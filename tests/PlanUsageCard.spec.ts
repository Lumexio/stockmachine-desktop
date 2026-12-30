import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import PlanUsageCard from '../src/components/plan/PlanUsageCard.vue';

const apiFetch = vi.fn();
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));

function status(plan: 'free' | 'pro' | 'max', usage: { products: number; locations: number; accounts: number }) {
  const limits = { free: [100, 1, 1], pro: [1000, 3, 10], max: [5000, 10, 50] }[plan];
  return { data: { plan_id: plan, plan_name: `${plan} Plan`, limits: { maxProducts: limits[0], maxLocations: limits[1] }, usage, seats: limits[2] } };
}

async function mountAs(role: string) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useAuthStore().$patch({ accessToken: 't', user: { id: 1, name: 'A', email: 'a@x.io', role } as any });
  const wrapper = mount(PlanUsageCard, { global: { plugins: [pinia, vuetify], stubs: { RouterLink: true } } });
  await flushPromises();
  return wrapper;
}

describe('PlanUsageCard', () => {
  beforeEach(() => { apiFetch.mockReset(); }); // braces: a function returned here would run as cleanup

  it('shows each limit with its usage, quietly while far from it', async () => {
    apiFetch.mockResolvedValue(status('pro', { products: 120, locations: 1, accounts: 2 }));
    const card = await mountAs('owner');
    expect(card.find('[data-test="usage-products"]').text()).toBe('120 / 1,000');
    expect(card.find('[data-test="usage-accounts"]').text()).toBe('2 / 10');
    expect(card.find('[data-test="usage-nudge"]').exists()).toBe(false);
  });

  it('nudges owners at 80% and says new additions pause at the limit', async () => {
    apiFetch.mockResolvedValue(status('free', { products: 85, locations: 1, accounts: 1 }));
    const card = await mountAs('owner');
    const nudge = card.find('[data-test="usage-nudge"]');
    expect(nudge.classes()).toContain('text-error'); // locations and accounts are full on Free
    expect(nudge.text()).toContain('new additions are paused');
    expect(card.find('[data-test="usage-upgrade"]').exists()).toBe(true);
  });

  it('offers no upgrade to members or on Max', async () => {
    apiFetch.mockResolvedValue(status('free', { products: 95, locations: 1, accounts: 1 }));
    expect((await mountAs('member')).find('[data-test="usage-upgrade"]').exists()).toBe(false);

    apiFetch.mockResolvedValue(status('max', { products: 4500, locations: 2, accounts: 3 }));
    const max = await mountAs('owner');
    expect(max.find('[data-test="usage-nudge"]').exists()).toBe(true);
    expect(max.find('[data-test="usage-upgrade"]').exists()).toBe(false);

  });

  it('hides itself when the plan status cannot load, so the dashboard still works', async () => {
    apiFetch.mockImplementation(() => Promise.reject(new Error('offline')));
    expect((await mountAs('owner')).find('[data-test="plan-usage"]').exists()).toBe(false);
  });
});
