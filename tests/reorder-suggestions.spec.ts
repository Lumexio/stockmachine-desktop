import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import ReorderSuggestions from '../src/components/products/ReorderSuggestions.vue';
import { toRequestBody } from '../src/utils/sync-service.js';

const fetchQuery = vi.fn();
const updateMutation = vi.fn();
vi.mock('../src/api/generic-fetch-queries', () => ({ useGenericFetchQueries: () => ({ fetchQuery, updateMutation }) }));

const product = (id: number, extra: object) => ({
  id, name: `P${id}`, quantity: 30, min_stock: 10, lead_time_days: 7, avg_daily_use: 2, suggested_min_stock: 18, ...extra,
});

describe('ReorderSuggestions (desktop)', () => {
  beforeEach(() => {
    vi.stubGlobal('visualViewport', { width: 1024, height: 768, addEventListener: () => {}, removeEventListener: () => {} });
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    fetchQuery.mockReset().mockResolvedValue([product(1, {}), product(2, { suggested_min_stock: null }), product(3, { suggested_min_stock: 10 })]);
    updateMutation.mockReset().mockResolvedValue(undefined);
  });

  it('lists differing suggestions and applies one through the offline layer with the whole row', async () => {
    const wrapper = mount(ReorderSuggestions, { props: { modelValue: true }, global: { plugins: [vuetify] }, attachTo: document.body });
    await flushPromises();

    expect(document.querySelectorAll('.v-overlay tbody tr')).toHaveLength(1);
    (document.querySelector('[data-test="apply-1"]') as HTMLElement).click();
    await flushPromises();

    expect(updateMutation).toHaveBeenCalledWith(expect.objectContaining({ id: 1, quantity: 30, min_stock: 18 }));
    expect(wrapper.emitted('applied')).toHaveLength(1);
    expect(document.querySelector('[data-test="apply-1"]')).toBeNull();
    wrapper.unmount();
  });

  it('syncs lead time to the server but never the computed suggestion fields', () => {
    const body = toRequestBody('products', product(1, { lead_time_days: 12 }));
    expect(body).toMatchObject({ min_stock: 10, lead_time_days: 12 });
    expect(body).not.toHaveProperty('suggested_min_stock');
    expect(body).not.toHaveProperty('avg_daily_use');
  });
});
