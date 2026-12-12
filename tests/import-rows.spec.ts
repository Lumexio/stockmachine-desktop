import { describe, it, expect } from 'vitest';
import { relationNames, toImportBodies, type ImportField } from '../src/components/generics/import-rows';

const fields: ImportField[] = [
  { key: 'name', label: 'Name' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'description', label: 'Description' },
  { key: 'category_name', label: 'Category Name', fk: 'category_id', endpoint: 'categories' },
];
const mapping = { Name: 'name', Qty: 'quantity', Notes: 'description', Category: 'category_name', Ignored: '' };

describe('import rows (web F-003, desktop F-008)', () => {
  it('turns category names into ids and never sends the name field', () => {
    const rows = [{ Name: 'Cola', Qty: 4, Notes: 'Cold', Category: ' drinks ', Ignored: 'x' }];
    const bodies = toImportBodies(rows, mapping, fields, { category_id: new Map([['drinks', 9]]) });
    expect(bodies).toEqual([{ name: 'Cola', quantity: 4, description: 'Cold', category_id: 9 }]);
  });

  it('leaves out blank cells and a quantity that is not a number', () => {
    const rows = [{ Name: 'Chips', Qty: '', Notes: '', Category: '' }, { Name: 'Gum', Qty: 'n/a' }];
    expect(toImportBodies(rows, mapping, fields, {})).toEqual([{ name: 'Chips' }, { name: 'Gum' }]);
  });

  it('lists each relation name once, ignoring case', () => {
    const rows = [{ Category: 'Drinks' }, { Category: 'drinks ' }, { Category: 'Snacks' }, { Category: '' }];
    expect(relationNames(rows, mapping, 'category_name')).toEqual(['drinks', 'Snacks']);
  });
});
