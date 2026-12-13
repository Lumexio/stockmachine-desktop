import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import * as XLSX from 'xlsx';
import vuetify from '../src/plugins/vuetify';
import { useI18nStore } from '../src/store/i18n';
import ImportWizard from '../src/components/generics/ImportWizard.vue';

const csvFile = (text: string) => new File([text], 'rows.csv', { type: 'text/csv' });
const xlsxFile = (rows: object[]) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Sheet1');
  return new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'rows.xlsx');
};

function setup(locale = 'en') {
  const pinia = createPinia();
  setActivePinia(pinia);
  const i18n = useI18nStore();
  i18n.setLocale(locale);
  // The dialog teleports to <body>; rendering it inline keeps the wizard inside the wrapper.
  const wrapper = mount(ImportWizard, {
    props: { modelValue: true },
    global: { plugins: [pinia, vuetify], stubs: { 'v-dialog': { template: '<div><slot /></div>' } } },
  });
  return { wrapper, vm: wrapper.vm as any, i18n };
}

describe('ImportWizard', () => {
  beforeEach(() => localStorage.clear());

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
});
