import { apiFetch } from '../api/custom-fetch';

/**
 * Download the catalog snapshot as a JSON file the restore screen accepts.
 * The whole response is the snapshot: the importer needs schema and version, not only `data`.
 */
export async function downloadSnapshotFile(fileName) {
  const snapshot = await apiFetch('/snapshots/catalog');
  const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
