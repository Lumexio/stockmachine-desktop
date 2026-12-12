import { describe, it, expect } from 'vitest';
import { parseServerDate } from '../src/utils/server-date';

describe('parseServerDate (web F-011, desktop F-016)', () => {
  it('reads SQLite timestamps as UTC, whatever the machine time zone', () => {
    expect(parseServerDate('2026-11-16 20:00:00').toISOString()).toBe('2026-11-16T20:00:00.000Z');
  });

  it('leaves timestamps that carry a zone alone', () => {
    expect(parseServerDate('2026-11-16T19:30:00.000Z').toISOString()).toBe('2026-11-16T19:30:00.000Z');
    expect(parseServerDate('2026-11-16T14:00:00-06:00').toISOString()).toBe('2026-11-16T20:00:00.000Z');
  });

  it('orders server and locally written rows correctly', () => {
    const rows = ['2026-11-16 20:00:00', '2026-11-16T19:30:00.000Z'];
    const newestFirst = [...rows].sort((a, b) => parseServerDate(b).getTime() - parseServerDate(a).getTime());
    expect(newestFirst).toEqual(rows);
  });
});
