export type ImportField = { key: string; label: string; fk?: string; endpoint?: string };
type Row = Record<string, unknown>;

export const nameKey = (value: unknown) => String(value).trim().toLocaleLowerCase();
const isBlank = (value: unknown) => value === undefined || value === null || String(value).trim() === '';

/** Distinct relation names (e.g. category names) the sheet uses in the column mapped to `fieldKey`. */
export function relationNames(rows: Row[], mapping: Record<string, string>, fieldKey: string): string[] {
  const columns = Object.keys(mapping).filter((column) => mapping[column] === fieldKey);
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
 * (looked up case-insensitively in `idsByFk`), blank cells are left out, and a quantity
 * that is not a number is dropped instead of being sent as NaN/null.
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
      } else if (key === 'quantity') {
        const quantity = Number(raw);
        if (Number.isFinite(quantity)) body.quantity = quantity;
      } else {
        body[key] = String(raw).trim();
      }
    }
    return body;
  });
}
