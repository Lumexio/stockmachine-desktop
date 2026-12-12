import { describe, it, expect, vi } from 'vitest';
import { downloadSnapshotFile } from '../src/utils/snapshot-file';

const envelope = { schema: 'stockmachine.catalog', version: 1, exportedAt: '2026-12-06T00:00:00Z', data: { products: [] } };
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: vi.fn(async () => envelope) }));

describe('downloadSnapshotFile (F-007, F-010)', () => {
  it('saves the whole snapshot, including schema and version, so it can be restored', async () => {
    const blobs = [];
    URL.createObjectURL = vi.fn((blob) => { blobs.push(blob); return 'blob:x'; });
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    await downloadSnapshotFile('backup.json');

    expect(JSON.parse(await blobs[0].text())).toEqual(envelope);
    expect(click).toHaveBeenCalled();
  });
});
