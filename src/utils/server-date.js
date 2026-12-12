/**
 * SQLite stores timestamps as "YYYY-MM-DD HH:MM:SS" in UTC with no zone marker, and
 * `new Date()` would read that as local time. Strings that already carry a zone are left alone.
 */
export function parseServerDate(value) {
  const zoneless = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value);
  return new Date(zoneless ? `${value.replace(' ', 'T')}Z` : value);
}
