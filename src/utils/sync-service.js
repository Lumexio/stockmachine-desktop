import { apiFetch } from '../api/custom-fetch';
import {
  getAll,
  add,
  remove,
  getAllQueued,
  dequeueOperation,
  incrementRetries,
  clearAllIdMaps,
  saveIdMap,
  getIdMap,
  replaceRecordId,
  getQueueLength,
} from '../api/indexeddb';
import { eventBus } from './eventBus';

const SYNC_STORES = ['products', 'categories', 'shelves', 'racks', 'suppliers', 'status'];

// Fields each backend Create/Update DTO accepts. The API rejects any other key
// (forbidNonWhitelisted), and queued payloads are whole local rows.
const DTO_FIELDS = {
  products: ['name', 'description', 'barcode', 'quantity', 'category_id', 'shelve_id', 'rack_id', 'status_id',
    'supplier_id', 'cost_price', 'selling_price', 'min_stock', 'lead_time_days', 'foto_product'],
  categories: ['name', 'description'],
  shelves: ['name', 'description'],
  racks: ['name', 'description', 'shelve_id'],
  suppliers: ['name', 'contact_name', 'email', 'phone', 'address'],
  status: ['name'],
};

/** Keep only DTO fields; empty text becomes null, which optional validators accept and '' does not. */
export function toRequestBody(endpoint, row) {
  const fields = DTO_FIELDS[endpoint] ?? Object.keys(row);
  const body = {};
  for (const key of fields) {
    if (row[key] === undefined) continue;
    body[key] = row[key] === '' ? null : row[key];
  }
  return body;
}

/** 4xx means the server will refuse this entry every time; 401 is handled by apiFetch, 408/429 are worth retrying. */
function isFinalError(error) {
  const status = Number(/^HTTP (\d{3})/.exec(error?.message ?? '')?.[1]);
  return status >= 400 && status < 500 && ![401, 408, 429].includes(status);
}

/**
 * Replace a cached store with the server's rows, keeping local rows that still have queued
 * creates or updates so offline work is not wiped before it syncs.
 */
export async function refreshStore(store) {
  const result = await apiFetch(`/${store}`);
  const items = result.data ?? [];
  const pendingIds = new Set(
    (await getAllQueued())
      .filter((q) => q.endpoint === store && (q.operation === 'create' || q.operation === 'update'))
      .map((q) => q.localId ?? q.payload?.id),
  );
  for (const item of await getAll(store)) {
    if (pendingIds.has(item.id)) continue;
    try { await remove(store, item.id); } catch { /* ignore */ }
  }
  for (const item of items) {
    if (pendingIds.has(item.id)) continue;
    try { await add(store, item); } catch { /* ignore */ }
  }
}

/** Resolve a potentially-local ID against the id_map. */
async function resolveId(endpoint, id) {
  const mapped = await getIdMap(endpoint, id);
  return mapped ? mapped.backendId : id;
}

/**
 * Resolve any FK fields in a payload that might point to locally-created records.
 * FK fields follow the convention: `{entity}_id` (e.g. category_id, shelve_id, rack_id).
 */
async function resolvePayloadIds(payload) {
  const FK_MAP = {
    category_id: 'categories',
    shelve_id: 'shelves',
    rack_id: 'racks',
    status_id: 'status',
    supplier_id: 'suppliers',
  };
  const resolved = { ...payload };
  for (const [field, endpoint] of Object.entries(FK_MAP)) {
    if (resolved[field] != null) {
      resolved[field] = await resolveId(endpoint, resolved[field]);
    }
  }
  return resolved;
}

let running = null;

/**
 * Run the sync queue against the backend. Calls made while a sync is running share it:
 * two concurrent runs would read the same queue and post each stock movement twice.
 * Emits 'syncComplete' on eventBus when done.
 */
export function runSync() {
  if (!running) running = syncQueue().finally(() => { running = null; });
  return running;
}

async function syncQueue() {
  const queue = await getAllQueued();
  if (queue.length === 0) return;

  let synced = 0;
  const errors = [];

  for (const entry of queue) {
    const { id: queueId, operation, endpoint, payload, localId, locationId } = entry;
    const headers = locationId ? { 'X-Location-Id': String(locationId) } : undefined;
    try {
      if (operation === 'create') {
        const body = toRequestBody(endpoint, await resolvePayloadIds(payload));
        const result = await apiFetch(`/${endpoint}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });
        const backendId = result.data?.id;
        if (backendId && localId) {
          await saveIdMap({ localId, endpoint, backendId });
          // Replace the local record with the backend-assigned ID
          const localRecord = (await getAll(endpoint)).find((r) => r.id === localId);
          if (localRecord) {
            const { _unsynced: _u, ...clean } = localRecord;
            await replaceRecordId(endpoint, localId, { ...clean, id: backendId });
          }
        }
      } else if (operation === 'update') {
        const backendId = await resolveId(endpoint, payload.id);
        const body = toRequestBody(endpoint, await resolvePayloadIds(payload));
        await apiFetch(`/${endpoint}/${backendId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(body),
        });
      } else if (operation === 'delete') {
        const backendId = await resolveId(endpoint, payload.id);
        await apiFetch(`/${endpoint}/${backendId}`, { method: 'DELETE', headers });
      } else if (operation === 'entry' || operation === 'withdrawal') {
        const backendId = await resolveId(endpoint, payload.id);
        await apiFetch(`/${endpoint}/${backendId}/${operation}`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            quantity: payload.quantity,
            notes: payload.notes,
          }),
        });
      }

      await dequeueOperation(queueId);
      synced++;
    } catch (e) {
      if (isFinalError(e)) {
        await dequeueOperation(queueId); // rejected for good (validation, plan limit, permission): report and drop
      } else {
        await incrementRetries(queueId);
      }
      errors.push({ entry, error: e.message });
    }
  }

  // Refresh IndexedDB cache from backend after sync
  try {
    await Promise.all(SYNC_STORES.map(refreshStore));

    // Sync operation history
    try {
      const historyResult = await apiFetch('/history');
      const historyItems = historyResult.data ?? [];
      const db = await import('../api/indexeddb');
      const currentHistory = await getAll('operation_history');
      for (const item of currentHistory) {
        try { await db.remove('operation_history', item.id); } catch { /* ignore */ }
      }
      for (const item of historyItems) {
        try { await db.add('operation_history', item); } catch { /* ignore */ }
      }
    } catch (e) {
      console.error('Failed to sync operation history:', e);
    }

    // Entries still queued may refer to local ids, so keep the map until the queue is empty.
    if ((await getQueueLength()) === 0) await clearAllIdMaps();
  } catch { /* cache refresh is best-effort */ }

  eventBus.emit('refreshData');
  eventBus.emit('syncComplete', { synced, failed: errors.length, errors });
}
