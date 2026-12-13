import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import * as XLSX from 'xlsx';
import vuetify from '../src/plugins/vuetify';
import { useI18nStore } from '../src/store/i18n';
import { useAuthStore } from '../src/store/auth';
import { apiFetch } from '../src/api/custom-fetch';
import ImportWizard from '../src/components/generics/ImportWizard.vue';

vi.mock('../src/api/custom-fetch', () => ({ apiFetch: vi.fn() }));
// Keep the real reader/writer for building test files; only the browser download is replaced.
vi.mock('xlsx', async (importOriginal) => ({ ...(await importOriginal<typeof import('xlsx')>()), writeFile: vi.fn() }));
const sheetRows = (call: number) => {
  const wb = vi.mocked(XLSX.writeFile).mock.calls[call][0];
  return XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1 });
};
const api = vi.mocked(apiFetch);

const csvFile = (text: string) => new File([text], 'rows.csv', { type: 'text/csv' });
const xlsxFile = (rows: object[]) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Sheet1');
  return new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'rows.xlsx');
};

function setup(locale = 'en', locationId: number | null = 1) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const i18n = useI18nStore();
  i18n.setLocale(locale);
  const auth = useAuthStore();
  auth.locations = [{ id: 1, name: 'Main store', org_id: 1 }];
  auth.currentLocationId = locationId;
  // The dialog teleports to <body>; rendering it inline keeps the wizard inside the wrapper.
  const wrapper = mount(ImportWizard, {
    props: { modelValue: true },
    global: { plugins: [pinia, vuetify], stubs: { 'v-dialog': { template: '<div><slot /></div>' } } },
  });
  return { wrapper, vm: wrapper.vm as any, i18n };
}

describe('ImportWizard', () => {
  beforeEach(() => {
    localStorage.clear();
    api.mockReset();
    vi.mocked(XLSX.writeFile).mockReset();
    vi.stubGlobal('alert', vi.fn());
  });

  it('fills {placeholders} in translations and leaves unknown ones alone', () => {
    const { i18n } = setup();
    expect(i18n.t('importExport.ready', { count: 3, entity: 'Products' })).toBe('Ready to import 3 rows into Products.');
    expect(i18n.t('importExport.ready', { count: 3 })).toBe('Ready to import 3 rows into {entity}.');
  });

  it('shows the wizard in the chosen language', () => {
    const { wrapper } = setup('es');
    expect(wrapper.text()).toContain('Asistente de importación');
    expect(wrapper.text()).toContain('Elegir datos');
    expect(wrapper.text()).not.toContain('Select Entity');
  });

  it('still matches English column headers while the app is in Spanish', async () => {
    const { vm } = setup('es');
    vm.selectedEntity = 'products';
    vm.file = xlsxFile([{ Name: 'Cola', Cantidad: 4, 'Category Name': 'Drinks', Notes: 'x' }]);
    await vm.handleFileUpload(vm.file);

    await vi.waitFor(() => expect(vm.rawData).toHaveLength(1));
    expect(vm.mapping).toEqual({ Name: 'name', Cantidad: 'quantity', 'Category Name': 'category_name' });
    expect(vm.error).toBe('');
  });

  it('explains an empty file and keeps Next disabled', async () => {
    const { wrapper, vm, i18n } = setup();
    vm.selectedEntity = 'products';
    vm.step = '2';
    vm.file = csvFile('Name\n');
    await vm.handleFileUpload(vm.file);

    await vi.waitFor(() => expect(vm.error).toBe(i18n.t('importExport.emptyFile')));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-test="import-error"]').text()).toBe(i18n.t('importExport.emptyFile'));
    expect(wrapper.find('[data-test="import-next"]').attributes('disabled')).toBeDefined();
  });

  it('explains an invalid JSON backup and keeps Next disabled', async () => {
    const { wrapper, vm, i18n } = setup();
    vm.selectedEntity = 'snapshot';
    vm.step = '2';
    vm.file = new File(['{not json'], 'backup.json');
    await vm.handleFileUpload(vm.file);

    await vi.waitFor(() => expect(vm.error).toBe(i18n.t('importExport.invalidJson')));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-test="import-next"]').attributes('disabled')).toBeDefined();
  });

  const productRows = (vm: any) => {
    vm.selectedEntity = 'products';
    vm.rawData = [{ Name: 'Cola', Category: 'drinks' }, { Name: 'Chips', Category: 'Snacks' }];
    vm.mapping = { Name: 'name', Category: 'category_name' };
    vm.checked = { keep: vm.rawData, skipped: [] };
  };

  it('saves a sheet in one request and creates missing categories in one more', async () => {
    const { vm } = setup();
    productRows(vm);
    api
      .mockResolvedValueOnce({ data: [{ id: 9, name: 'Drinks' }] }) // existing categories
      .mockResolvedValueOnce({ data: [{ id: 10, name: 'Snacks' }] }) // the missing one, created
      .mockResolvedValueOnce({ message: 'ok' });

    await vm.executeImport();

    expect(api).toHaveBeenCalledTimes(3);
    expect(api.mock.calls[1][0]).toBe('/categories/import/bulk');
    expect(JSON.parse(api.mock.calls[1][1]!.body as string)).toEqual({ items: [{ name: 'Snacks' }] });
    expect(api.mock.calls[2][0]).toBe('/products/import/bulk');
    expect(JSON.parse(api.mock.calls[2][1]!.body as string)).toEqual({
      products: [{ name: 'Cola', category_id: 9 }, { name: 'Chips', category_id: 10 }],
    });
    expect(vm.error).toBe('');
    expect(vm.result).toBe('Imported 2 rows into Products.');
  });

  it('names the target location, and refuses "all locations"', async () => {
    const named = setup();
    named.vm.step = '4';
    productRows(named.vm);
    await named.wrapper.vm.$nextTick();
    expect(named.wrapper.find('[data-test="import-location"]').text()).toContain('Main store');

    const all = setup('en', 0);
    all.vm.step = '4';
    productRows(all.vm);
    await all.wrapper.vm.$nextTick();
    expect(all.wrapper.find('[data-test="import-no-location"]').exists()).toBe(true);
    expect(all.wrapper.find('[data-test="import-location"]').exists()).toBe(false);
  });

  it('explains the plan limit in the user\'s language', async () => {
    const { vm, i18n } = setup('es');
    vm.selectedEntity = 'products';
    vm.rawData = [{ Name: 'Cola' }];
    vm.mapping = { Name: 'name' };
    vm.checked = { keep: vm.rawData, skipped: [] };
    api.mockRejectedValueOnce(new Error('Product limit reached for Free Plan (50 products maximum). Please upgrade your plan.'));

    await vm.executeImport();

    expect(vm.error).toBe(i18n.t('importExport.planLimit', { count: 1 }));
    expect(vm.error).toContain('No se importó nada');
  });

  it('reads a UTF-8 CSV without BOM, with semicolons and comma decimals, as written', async () => {
    const { vm } = setup('es');
    vm.selectedEntity = 'products';
    vm.file = new File([new TextEncoder().encode('Name;Cost Price;Barcode\nCafé;12,50;7501234567890\n')], 'rows.csv');
    await vm.handleFileUpload(vm.file);

    await vi.waitFor(() => expect(vm.rawData).toHaveLength(1));
    expect(vm.rawData[0]).toEqual({ Name: 'Café', 'Cost Price': '12,50', Barcode: '7501234567890' });
    expect(vm.mapping).toEqual({ Name: 'name', 'Cost Price': 'cost_price', Barcode: 'barcode' });
  });

  it('needs a Name column, then skips rows that exist and lists why', async () => {
    const { wrapper, vm } = setup();
    vm.selectedEntity = 'products';
    vm.rawData = [{ N: 'Cola', P: '2' }, { N: 'Bread', P: 'x' }, { N: 'Rice', P: '1' }];
    vm.mapping = { P: 'quantity' };
    vm.step = '3';
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-test="import-map-name"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="import-next"]').attributes('disabled')).toBeDefined();

    vm.mapping = { N: 'name', P: 'quantity' };
    api.mockResolvedValueOnce({ data: [{ id: 1, name: 'rice' }] });
    await vm.nextStep();
    await wrapper.vm.$nextTick();

    expect(api).toHaveBeenCalledWith('/products');
    expect(vm.step).toBe('4');
    expect(vm.checked.keep).toEqual([{ N: 'Cola', P: '2' }]);
    expect(wrapper.find('[data-test="import-ready"]').text()).toContain('Ready to import 1 rows');
    const skipped = wrapper.find('[data-test="import-skipped"]').text();
    expect(skipped).toContain('Row 3: Quantity is not a number (x)');
    expect(skipped).toContain('Row 4: "Rice" already exists here');
  });

  it('downloads a template with the column names in the user\'s language', () => {
    const { vm } = setup('es');
    vm.selectedEntity = 'categories';

    vm.downloadTemplate();

    expect(vi.mocked(XLSX.writeFile).mock.calls[0][1]).toBe('stockmachine-categories-template.xlsx');
    expect(sheetRows(0)).toEqual([['Nombre', 'Descripción']]);
  });

  it('shows the result instead of a popup, and lets the skipped rows be downloaded to fix', async () => {
    const { wrapper, vm } = setup();
    vm.selectedEntity = 'products';
    vm.rawData = [{ N: 'Cola', P: '2' }, { N: 'Gum', P: 'x' }];
    vm.mapping = { N: 'name', P: 'quantity' };
    vm.step = '3';
    api.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ message: 'ok' });
    await vm.nextStep();
    await vm.executeImport();
    await wrapper.vm.$nextTick();

    expect(window.alert).not.toHaveBeenCalled();
    expect(wrapper.find('[data-test="import-result"]').text()).toBe('Imported 1 rows into Products.');
    expect(wrapper.find('[data-test="import-skipped"]').text()).toContain('1 rows were skipped');
    expect(wrapper.find('[data-test="import-close"]').exists()).toBe(true);

    await wrapper.find('[data-test="import-skipped-download"]').trigger('click');
    expect(sheetRows(0)).toEqual([['N', 'P', 'Problem'], ['Gum', 'x', 'Quantity is not a number (x)']]);
  });
});
