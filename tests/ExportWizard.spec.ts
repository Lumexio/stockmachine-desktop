import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import * as XLSX from 'xlsx';
import vuetify from '../src/plugins/vuetify';
import { useI18nStore } from '../src/store/i18n';
import { apiFetch } from '../src/api/custom-fetch';
import ExportWizard from '../src/components/generics/ExportWizard.vue';
import ImportWizard from '../src/components/generics/ImportWizard.vue';

vi.mock('../src/api/custom-fetch', () => ({ apiFetch: vi.fn() }));
// Keep the real reader/writer; only the browser download is replaced.
vi.mock('xlsx', async (importOriginal) => ({ ...(await importOriginal<typeof import('xlsx')>()), writeFile: vi.fn() }));
const api = vi.mocked(apiFetch);

const lists: Record<string, object[]> = {
  '/products': [{
    id: 1, name: 'Cola', quantity: 24, description: 'Cold', category_id: 7, shelve_id: 3, rack_id: 5, supplier_id: 2,
    barcode: '7501234567890', cost_price: 0.8, selling_price: 1.5, min_stock: 6, org_id: 1, location_id: 1,
  }],
  '/categories': [{ id: 7, name: 'Drinks', description: '' }],
  '/shelves': [{ id: 3, name: 'A' }],
  '/racks': [{ id: 5, name: 'A1', shelve_id: 3 }],
  '/suppliers': [{ id: 2, name: 'Acme', email: 'sales@acme.test' }],
};

function mountWizard(component: any, locale = 'en') {
  const pinia = createPinia();
  setActivePinia(pinia);
  useI18nStore().setLocale(locale);
  return mount(component, {
    props: { modelValue: true },
    global: { plugins: [pinia, vuetify], stubs: { 'v-dialog': { template: '<div><slot /></div>' } } },
  });
}

async function exportWorkbook(locale = 'en'): Promise<XLSX.WorkBook> {
  const wrapper = mountWizard(ExportWizard, locale);
  await (wrapper.vm as any).confirmExport();
  return vi.mocked(XLSX.writeFile).mock.calls[0][0];
}

describe('ExportWizard (Excel)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(XLSX.writeFile).mockReset();
    api.mockReset();
    api.mockImplementation(async (path: string) => ({ data: lists[path] }) as any);
  });

  it('writes Products first, in the import columns, with names instead of ids', async () => {
    const wb = await exportWorkbook();

    expect(wb.SheetNames).toEqual(['Products', 'Categories', 'Shelves', 'Racks', 'Suppliers']);
    expect(XLSX.utils.sheet_to_json(wb.Sheets.Products)).toEqual([{
      Name: 'Cola', Quantity: 24, Description: 'Cold', 'Category name': 'Drinks', 'Shelf name': 'A', 'Rack name': 'A1',
      'Supplier name': 'Acme', Barcode: '7501234567890', 'Cost price': 0.8, 'Selling price': 1.5, 'Minimum stock': 6,
    }]);
    expect(XLSX.utils.sheet_to_json(wb.Sheets.Racks)).toEqual([{ Name: 'A1', Description: '', 'Shelf name': 'A' }]);
  });

  it('imports back with every column matched, and starts on the sheet of the chosen type', async () => {
    const wb = await exportWorkbook('es');
    const file = new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'export.xlsx');
    const vm = mountWizard(ImportWizard, 'es').vm as any;

    vm.selectedEntity = 'products';
    await vm.handleFileUpload(file);
    await vi.waitFor(() => expect(vm.rawData).toHaveLength(1));
    expect(vm.sheetName).toBe('Productos');
    expect(Object.values(vm.mapping).sort()).toEqual(
      ['barcode', 'category_name', 'cost_price', 'description', 'min_stock', 'name', 'quantity', 'rack_name', 'selling_price', 'shelve_name', 'supplier_name'],
    );

    vm.selectedEntity = 'suppliers';
    await vm.handleFileUpload(file);
    await vi.waitFor(() => expect(vm.sheetName).toBe('Proveedores'));
    expect(vm.rawData[0]).toMatchObject({ Nombre: 'Acme', 'Correo electrónico': 'sales@acme.test' });
  });

  it('exports products as CSV with a BOM, in the import columns', async () => {
    let blob: Blob | undefined;
    vi.stubGlobal('URL', { ...URL, createObjectURL: (b: Blob) => { blob = b; return 'blob:x'; }, revokeObjectURL: vi.fn() });
    const wrapper = mountWizard(ExportWizard);
    (wrapper.vm as any).format = 'csv';

    await (wrapper.vm as any).confirmExport();

    const text = await blob!.text();
    expect(text.charCodeAt(0)).toBe(0xfeff);
    expect(text.slice(1).split('\n')).toEqual([
      'Name,Quantity,Description,Category name,Shelf name,Rack name,Supplier name,Barcode,Cost price,Selling price,Minimum stock',
      'Cola,24,Cold,Drinks,A,A1,Acme,7501234567890,0.8,1.5,6',
    ]);
    expect(XLSX.writeFile).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

