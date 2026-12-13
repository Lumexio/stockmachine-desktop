import { describe, it, expect } from 'vitest';
import { checkRows, decodeText, parseNumber, relationNames, toImportBodies, type ImportField } from '../src/components/generics/import-rows';

const fields: ImportField[] = [
  { key: 'name', label: 'Name' },
  { key: 'quantity', label: 'Quantity', number: true },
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

  it.each([
    [12.5, 12.5], ['12,50', 12.5], ['12.50', 12.5], ['1,234', 1234], ['1,234.56', 1234.56], ['1.234,56', 1234.56],
    ['$ 12.50', 12.5], ['12,5 €', 12.5], ['1 234,5', 1234.5], ['0', 0], ['-3', -3],
  ])('reads %j as %j', (raw, expected) => {
    expect(parseNumber(raw)).toBe(expected);
  });

  it.each(['abc', '', '1,2,3', '12-5'])('does not guess a number from %j', (raw) => {
    expect(parseNumber(raw)).toBeNaN();
  });

  it('reads UTF-8 with or without a BOM, and falls back to Windows-1252', () => {
    const utf8 = new TextEncoder().encode('Café');
    expect(decodeText(utf8)).toBe('Café');
    expect(decodeText(new Uint8Array([0xef, 0xbb, 0xbf, ...utf8]))).toBe('Café');
    expect(decodeText(new Uint8Array([0x43, 0x61, 0x66, 0xe9]))).toBe('Café');
  });

  it('keeps good rows and lists the rest with sheet row numbers and reasons', () => {
    const rules: ImportField[] = [...fields, { key: 'email', label: 'Email', email: true }, { key: 'name2', label: 'x', max: 3 }];
    const map = { Name: 'name', Qty: 'quantity', Mail: 'email', Short: 'name2' };
    const rows = [
      { Name: 'Cola', Qty: '4' }, // row 2: kept
      { Name: '', Qty: '1' }, // row 3: no name
      { Name: 'Chips', Qty: 'lots' }, // row 4: not a number
      { Name: 'Gum', Qty: '-1' }, // row 5: negative
      { Name: 'Tea', Mail: 'nope' }, // row 6: bad email
      { Name: 'Rice', Short: 'toolong' }, // row 7: too long
      { Name: 'Bread' }, // row 8: already in the location
      { Name: ' cola ' }, // row 9: repeats row 2
      { Name: '', Qty: '' }, // row 10: blank, dropped silently
    ];

    const { keep, skipped } = checkRows(rows, map, rules, new Set(['bread']));

    expect(keep).toEqual([{ Name: 'Cola', Qty: '4' }]);
    expect(skipped).toEqual([
      { row: 3, reason: 'missingName' },
      { row: 4, reason: 'notNumber', params: { field: 'quantity', value: 'lots' } },
      { row: 5, reason: 'negative', params: { field: 'quantity' } },
      { row: 6, reason: 'badEmail', params: { value: 'nope' } },
      { row: 7, reason: 'tooLong', params: { field: 'name2', max: 3 } },
      { row: 8, reason: 'exists', params: { name: 'Bread' } },
      { row: 9, reason: 'duplicateInFile', params: { first: 2 } },
    ]);
  });

  it('turns price and stock text into numbers in the request body', () => {
    const rules: ImportField[] = [{ key: 'name', label: 'Name' }, { key: 'cost_price', label: 'Cost Price', number: true }, { key: 'barcode', label: 'Barcode' }];
    const bodies = toImportBodies([{ N: 'Cola', P: '12,50', B: 7501234567890 }], { N: 'name', P: 'cost_price', B: 'barcode' }, rules, {});
    expect(bodies).toEqual([{ name: 'Cola', cost_price: 12.5, barcode: '7501234567890' }]);
  });
});
