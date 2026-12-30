import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { eventBus } from '../src/utils/eventBus';
import ProductsMain from '../src/views/products/products-main.vue';

// The table reads through the offline layer; hand it a fixed product list instead.
vi.mock('../src/api/generic-fetch-queries', () => ({
  useGenericFetchQueries: () => ({
    fetchRelatedData: async () => ({
      products: [{ id: 1, name: 'Mug', quantity: 4, barcode: ' 7501234567890 ', category_id: null, shelve_id: null, rack_id: null, supplier_id: null }],
      categories: [], shelves: [], racks: [], suppliers: [],
    }),
    createMutation: vi.fn(), updateMutation: vi.fn(), deleteMutation: vi.fn(),
  }),
}));
vi.mock('vue-toast-notification', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }) }));

function scan(code: string) {
  [...code, 'Enter'].forEach((key, index) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: 1000 + index * 5 });
    window.dispatchEvent(event);
  });
}

function mountPage() {
  const pinia = createPinia();
  setActivePinia(pinia);
  return mount(ProductsMain, {
    global: {
      plugins: [pinia, vuetify],
      provide: { eventBus },
      stubs: {
        StockAdjustmentModal: {
          props: ['modelValue', 'product', 'operation'],
          template: '<div data-test="adjust" :data-open="modelValue" :data-operation="operation">{{ product && product.name }}</div>',
        },
      },
    },
    attachTo: document.body,
  });
}

describe('Products handheld scanner (desktop)', () => {
  beforeEach(() => {
    vi.stubGlobal('visualViewport', { width: 1024, height: 768, addEventListener: () => {}, removeEventListener: () => {} });
    document.body.innerHTML = '';
  });

  it('finds the scanned product and opens a stock withdrawal for it', async () => {
    const wrapper = mountPage();
    await flushPromises();
    scan('7501234567890');
    await flushPromises();

    expect(document.querySelector('[data-test="scan-result"]')?.textContent).toContain('Mug');
    (document.querySelector('[data-test="scan-withdrawal"]') as HTMLElement).click();
    await flushPromises();

    const adjust = wrapper.find('[data-test="adjust"]');
    expect(adjust.attributes('data-open')).toBe('true');
    expect(adjust.attributes('data-operation')).toBe('withdrawal');
    expect(adjust.text()).toBe('Mug');
    wrapper.unmount();
  });

  it('opens the create form with an unknown barcode filled in', async () => {
    const wrapper = mountPage();
    await flushPromises();
    scan('0000000000001');
    await flushPromises();

    (document.querySelector('[data-test="scan-create"]') as HTMLElement).click();
    await flushPromises();

    const values = [...document.querySelectorAll<HTMLInputElement>('.v-overlay input')].map((input) => input.value);
    expect(values).toContain('0000000000001');
    wrapper.unmount();
  });

  it('stops listening when the page closes', async () => {
    const seen = vi.fn();
    const wrapper = mountPage();
    await flushPromises();
    wrapper.unmount();
    eventBus.on('barcode:scanned', seen);
    scan('7501234567890');
    expect(seen).not.toHaveBeenCalled();
    eventBus.off('barcode:scanned', seen);
  });
});
