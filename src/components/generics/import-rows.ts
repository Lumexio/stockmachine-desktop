/**
 * One importable field. `label` is the English column name a file may already use; `max`, `number`
 * and `email` mirror the backend DTO rules, so a row that would fail there is skipped here instead
 * of rejecting the whole all-or-nothing import.
 */
export type ImportField = {
  key: string;
  label: string;
  fk?: string;
  endpoint?: string;
  max?: number;
  number?: boolean;
  email?: boolean;
};
type Row = Record<string, unknown>;
export type Skipped = { row: number; reason: string; params?: Record<string, string | number> };

export const nameKey = (value: unknown) => String(value).trim().toLocaleLowerCase();
const isBlank = (value: unknown) => value === undefined || value === null || String(value).trim() === '';

/** CSV bytes to text: UTF-8 (most tools, BOM or not), else Windows-1252 (older Excel "CSV"). */
export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/**
 * "12,50", "1.234,56", "1,234.56", "$ 12.50" and "12,5 €" to numbers; anything else is NaN.
 * shortcut: a lone dot is always a decimal point ("1.234" is 1.234), as in a spreadsheet set to
 * English; a lone comma followed by groups of three digits ("1,234") is a thousands separator.
 */
export function parseNumber(raw: unknown): number {
  if (typeof raw === 'number') return raw;
  let s = String(raw).replace(/[\s '’]/g, '').replace(/^[^\d.,-]+|[^\d.,]+$/g, '');
  const comma = s.lastIndexOf(',');
  const dot = s.lastIndexOf('.');
  if (comma > -1 && dot > -1) s = comma > dot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (comma > -1) s = /^-?\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const columnsFor = (mapping: Record<string, string>, key: string) => Object.keys(mapping).filter((c) => mapping[c] === key);

/**
 * Splits the sheet into rows to import and rows to skip, with the reason and the sheet row number
 * (header is row 1). Fully blank rows are dropped silently; names already in `existingNames`
 * (lower-cased) or repeated in the file are skipped, so running an import twice adds nothing.
 */
export function checkRows(
  rows: Row[],
  mapping: Record<string, string>,
  fields: ImportField[],
  existingNames: Set<string>,
): { keep: Row[]; skipped: Skipped[] } {
  const keep: Row[] = [];
  const skipped: Skipped[] = [];
  const firstRowByName = new Map<string, number>();
  const nameColumns = columnsFor(mapping, 'name');

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const mappedCells = Object.keys(mapping).filter((c) => mapping[c]).map((c) => row[c]);
    if (mappedCells.every(isBlank)) return;

    const name = nameColumns.map((c) => row[c]).find((v) => !isBlank(v));
    const problem = ((): Omit<Skipped, 'row'> | null => {
      if (isBlank(name)) return { reason: 'missingName' };
      for (const [column, key] of Object.entries(mapping)) {
        const field = fields.find((f) => f.key === key);
        const raw = row[column];
        if (!field || isBlank(raw)) continue;
        if (field.number) {
          const value = parseNumber(raw);
          if (Number.isNaN(value)) return { reason: 'notNumber', params: { field: key, value: String(raw).trim() } };
          if (value < 0) return { reason: 'negative', params: { field: key } };
        } else if (field.email && !EMAIL.test(String(raw).trim())) {
          return { reason: 'badEmail', params: { value: String(raw).trim() } };
        } else if (field.max && String(raw).trim().length > field.max) {
          return { reason: 'tooLong', params: { field: key, max: field.max } };
        }
      }
      const key = nameKey(name);
      if (existingNames.has(key)) return { reason: 'exists', params: { name: String(name).trim() } };
      if (firstRowByName.has(key)) return { reason: 'duplicateInFile', params: { first: firstRowByName.get(key)! } };
      return null;
    })();

    if (problem) skipped.push({ row: rowNumber, ...problem });
    else {
      firstRowByName.set(nameKey(name), rowNumber);
      keep.push(row);
    }
  });
  return { keep, skipped };
}

/** Distinct relation names (e.g. category names) the sheet uses in the column mapped to `fieldKey`. */
export function relationNames(rows: Row[], mapping: Record<string, string>, fieldKey: string): string[] {
  const columns = columnsFor(mapping, fieldKey);
  const names = new Map<string, string>();
  for (const row of rows) {
    for (const column of columns) {
      if (!isBlank(row[column])) names.set(nameKey(row[column]), String(row[column]).trim());
    }
  }
  return [...names.values()];
}

/**
 * Spreadsheet rows to request bodies the backend DTOs accept: relation names become ids
 * (looked up case-insensitively in `idsByFk`), blank cells are left out, and a number field
 * that does not parse is dropped instead of being sent as NaN/null.
 */
export function toImportBodies(
  rows: Row[],
  mapping: Record<string, string>,
  fields: ImportField[],
  idsByFk: Record<string, Map<string, number>>,
): Row[] {
  return rows.map((row) => {
    const body: Row = {};
    for (const [column, key] of Object.entries(mapping)) {
      const raw = row[column];
      if (!key || isBlank(raw)) continue;
      const field = fields.find((f) => f.key === key);
      if (field?.fk) {
        const id = idsByFk[field.fk]?.get(nameKey(raw));
        if (id) body[field.fk] = id;
      } else if (field?.number) {
        const value = parseNumber(raw);
        if (Number.isFinite(value)) body[key] = value;
      } else {
        body[key] = String(raw).trim();
      }
    }
    return body;
  });
}
