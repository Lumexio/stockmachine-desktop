import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  add,
  getAll,
  getById,
  enqueueOperation,
  getAllQueued,
  getQueueLength,
  getIdMap,
  remove,
  dequeueOperation,
  clearAllIdMaps,
  saveIdMap,
} from '../src/api/indexeddb';
import { runSync, refreshStore } from '../src/utils/sync-service';
import { eventBus } from '../src/utils/eventBus';
import { apiFetch } from '../src/api/custom-fetch';

// Mock the network custom-fetch client
vi.mock('../src/api/custom-fetch', () => ({
  apiFetch: vi.fn(),
}));

describe('Offline Sync Service', () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    // Clear databases and queue
    const products = await getAll('products');
    for (const p of products) {
      await remove('products', p.id);
    }
    const categories = await getAll('categories');
    for (const c of categories) {
      await remove('categories', c.id);
    }
    const queued = await getAllQueued();
    for (const q of queued) {
      await dequeueOperation(q.id);
    }
    const history = await getAll('operation_history');
    for (const h of history) {
      await remove('operation_history', h.id);
    }
    await clearAllIdMaps();
  });

  it('should successfully sync create, update, and delete actions', async () => {
    // 1. Mock API fetch to return new record ID
    apiFetch.mockImplementation(async (path, options) => {
      if (path === '/products' && options.method === 'POST') {
        return { data: { id: 12345 } };
      }
      // For backend cache refreshes at the end of runSync
      return { data: [] };
    });

    // 2. Add local product
    const localId = await add('products', { name: 'Local Product', quantity: 10 });
    await enqueueOperation({
      operation: 'create',
      endpoint: 'products',
      payload: { name: 'Local Product', quantity: 10, id: localId },
      localId,
    });

    expect(await getQueueLength()).toBe(1);

    // 3. Execute runSync
    await runSync();

    // Verify apiFetch post request
    expect(apiFetch).toHaveBeenCalledWith('/products', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ name: 'Local Product', quantity: 10 }),
    }));

    // Queue should be processed and empty
    expect(await getQueueLength()).toBe(0);

    // ID should be mapped
    const mapping = await getIdMap('products', localId);
    expect(mapping).toBeDefined();
    expect(mapping.backendId).toBe(12345);

    // The local record should be updated with the backend ID
    const productWithBackendId = await getById('products', 12345);
    expect(productWithBackendId).toBeDefined();
    expect(productWithBackendId.name).toBe('Local Product');
    expect(productWithBackendId.id).toBe(12345);

    // 4. Mock UPDATE
    apiFetch.mockReset();
    apiFetch.mockImplementation(async (path, options) => {
      return { data: [] };
    });

    // Enqueue update action
    await enqueueOperation({
      operation: 'update',
      endpoint: 'products',
      payload: { id: 12345, name: 'Local Product Updated', quantity: 12 },
    });

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/products/12345', expect.objectContaining({
      method: 'PUT',
      body: JSON.stringify({ name: 'Local Product Updated', quantity: 12 }),
    }));
    expect(await getQueueLength()).toBe(0);

    // 5. Mock DELETE
    apiFetch.mockReset();
    apiFetch.mockImplementation(async (path, options) => {
      return { data: [] };
    });

    // Enqueue delete action
    await enqueueOperation({
      operation: 'delete',
      endpoint: 'products',
      payload: { id: 12345 },
    });

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/products/12345', expect.objectContaining({
      method: 'DELETE',
    }));
    expect(await getQueueLength()).toBe(0);

    // 6. Mock ENTRY with local ID resolving
    apiFetch.mockReset();
    apiFetch.mockImplementation(async (path, options) => {
      return { data: [] };
    });

    const localIdForEntry = 999;
    await saveIdMap({ localId: localIdForEntry, endpoint: 'products', backendId: 54321 });

    await enqueueOperation({
      operation: 'entry',
      endpoint: 'products',
      payload: { id: localIdForEntry, quantity: 5, notes: 'Restock' },
    });

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/products/54321/entry', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ quantity: 5, notes: 'Restock' }),
    }));
    expect(await getQueueLength()).toBe(0);

    // 7. Mock WITHDRAWAL
    apiFetch.mockReset();
    apiFetch.mockImplementation(async (path, options) => {
      return { data: [] };
    });

    await enqueueOperation({
      operation: 'withdrawal',
      endpoint: 'products',
      payload: { id: 54321, quantity: 2, notes: 'Damaged' },
    });

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/products/54321/withdrawal', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ quantity: 2, notes: 'Damaged' }),
    }));
    expect(await getQueueLength()).toBe(0);
  });

  it('sends only the fields the API accepts, with empty text as null (F-002)', async () => {
    apiFetch.mockResolvedValue({ data: [] });
    await enqueueOperation({
      operation: 'update',
      endpoint: 'suppliers',
      payload: { id: 7, name: 'Acme', email: '', org_id: 1, location_id: 2, created_at: 'x', updated_at: 'y', _unsynced: true },
    });

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/suppliers/7', expect.objectContaining({
      method: 'PUT',
      body: JSON.stringify({ name: 'Acme', email: null }),
    }));
  });

  it('drops an entry the server rejects with a 4xx and reports it, but retries a 5xx (F-002)', async () => {
    apiFetch.mockImplementation(async (path, options) => {
      if (path === '/products' && options?.method === 'POST') throw new Error('HTTP 400: Product limit reached');
      if (path === '/categories' && options?.method === 'POST') throw new Error('HTTP 503');
      return { data: [] };
    });
    const done = new Promise((resolve) => eventBus.on('syncComplete', resolve));
    await enqueueOperation({ operation: 'create', endpoint: 'products', payload: { name: 'P' }, localId: 1 });
    await enqueueOperation({ operation: 'create', endpoint: 'categories', payload: { name: 'C' }, localId: 2 });

    await runSync();

    const queue = await getAllQueued();
    expect(queue.map((q) => q.endpoint)).toEqual(['categories']);
    const { errors } = await done;
    expect(errors.map((e) => e.error)).toContain('HTTP 400: Product limit reached');
  });

  it('runs one sync at a time so a stock movement is posted once (F-001)', async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    apiFetch.mockImplementation(async (path) => {
      if (path === '/products/1/entry') await gate;
      return { data: [] };
    });
    await enqueueOperation({ operation: 'entry', endpoint: 'products', payload: { id: 1, quantity: 3 } });

    const first = runSync();
    const second = runSync();
    release();
    await Promise.all([first, second]);

    expect(apiFetch.mock.calls.filter(([path]) => path === '/products/1/entry')).toHaveLength(1);
  });

  it('keeps unsynced local rows when the cache is refreshed (F-003)', async () => {
    const localId = await add('products', { name: 'Offline only', _unsynced: true });
    await enqueueOperation({ operation: 'create', endpoint: 'products', payload: { name: 'Offline only' }, localId });
    apiFetch.mockResolvedValue({ data: [{ id: 500, name: 'From server' }] });

    await refreshStore('products');

    const names = (await getAll('products')).map((p) => p.name).sort();
    expect(names).toEqual(['From server', 'Offline only']);
  });

  it('replays a queued movement at the location it was made in (F-011)', async () => {
    apiFetch.mockResolvedValue({ data: [] });
    localStorage.setItem('auth', JSON.stringify({ currentLocationId: 1 }));
    await enqueueOperation({ operation: 'withdrawal', endpoint: 'products', payload: { id: 9, quantity: 3 } });
    localStorage.setItem('auth', JSON.stringify({ currentLocationId: 2 }));

    await runSync();

    expect(apiFetch).toHaveBeenCalledWith('/products/9/withdrawal', expect.objectContaining({
      headers: { 'X-Location-Id': '1' },
    }));
    localStorage.removeItem('auth');
  });
});
