import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { ref } from 'vue';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import PlanUsageCard from '../src/components/plan/PlanUsageCard.vue';

const apiFetch = vi.fn();
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));
const online = ref(true);
vi.mock('../src/composables/use-connectivity', () => ({ useConnectivity: () => ({ isOnline: online }) }));

function status(plan: 'free' | 'pro' | 'max', usage: { products: number; locations: number; accounts: number }) {
  const limits = { free: [100, 1, 1], pro: [1000, 3, 10], max: [5000, 10, 50] }[plan];
  return { data: { plan_id: plan, plan_name: `${plan} Plan`, limits: { maxProducts: limits[0], maxLocations: limits[1] }, usage, seats: limits[2] } };
}

const handlers: Record<string, () => void> = {};
const eventBus = { on: (e: string, f: () => void) => { handlers[e] = f; }, off: (e: string) => { delete handlers[e]; } };

async function mountAs(role: string | null) {
  const pinia = createPinia();
  setActivePinia(pinia);
  if (role) useAuthStore().$patch({ accessToken: 't', user: { id: 1, name: 'A', email: 'a@x.io', role } as any });
  const wrapper = mount(PlanUsageCard, { global: { plugins: [pinia, vuetify], stubs: { RouterLink: true }, provide: { eventBus } } });
  await flushPromises();
  return wrapper;
}

describe('PlanUsageCard', () => {
  beforeEach(() => { apiFetch.mockReset(); online.value = true; }); // braces: a function returned here would run as cleanup

  it('shows each limit with its usage, quietly while far from it', async () => {
    apiFetch.mockResolvedValue(status('pro', { products: 120, locations: 1, accounts: 2 }));
    const card = await mountAs('owner');
    expect(card.find('[data-test="usage-products"]').text()).toBe('120 / 1,000');
    expect(card.find('[data-test="usage-accounts"]').text()).toBe('2 / 10');
    expect(card.find('[data-test="usage-nudge"]').exists()).toBe(false);
  });

  it('stays quiet while only some limits are full, as on a new Free account', async () => {
    apiFetch.mockResolvedValue(status('free', { products: 2, locations: 1, accounts: 1 }));
    expect((await mountAs('owner')).find('[data-test="usage-nudge"]').exists()).toBe(false);
  });

  it('warns once every limit is at 80%, and says additions are paused once products are full', async () => {
    apiFetch.mockResolvedValue(status('max', { products: 4500, locations: 9, accounts: 45 }));
    expect((await mountAs('owner')).find('[data-test="usage-nudge"]').classes()).toContain('text-warning');

    // Free's one location and one account are full from day one, but products still have room.
    apiFetch.mockResolvedValue(status('free', { products: 85, locations: 1, accounts: 1 }));
    expect((await mountAs('owner')).find('[data-test="usage-nudge"]').classes()).toContain('text-warning');

    apiFetch.mockResolvedValue(status('free', { products: 100, locations: 1, accounts: 1 }));
    const card = await mountAs('owner');
    const nudge = card.find('[data-test="usage-nudge"]');
    expect(nudge.classes()).toContain('text-error');
    expect(nudge.text()).toContain('new additions are paused');
    expect(card.find('[data-test="usage-upgrade"]').exists()).toBe(true);
  });

  it('offers no upgrade to members or on Max', async () => {
    apiFetch.mockResolvedValue(status('free', { products: 95, locations: 1, accounts: 1 }));
    expect((await mountAs('member')).find('[data-test="usage-upgrade"]').exists()).toBe(false);

    apiFetch.mockResolvedValue(status('max', { products: 4500, locations: 9, accounts: 45 }));
    const max = await mountAs('owner');
    expect(max.find('[data-test="usage-nudge"]').exists()).toBe(true);
    expect(max.find('[data-test="usage-upgrade"]').exists()).toBe(false);
    // Nothing is above Max, so its message must not tell people to upgrade.
    expect(max.find('[data-test="usage-nudge"]').text()).toContain('Max plan');
    expect(max.find('[data-test="usage-nudge"]').text()).not.toContain('pgrade');
  });

  it('never calls the server without a session or offline, so offline-only users stay signed in', async () => {
    await mountAs(null);
    online.value = false;
    await mountAs('owner');
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('reloads when the dashboard refreshes and when the connection comes back', async () => {
    online.value = false;
    const card = await mountAs('owner');
    apiFetch.mockResolvedValue(status('pro', { products: 120, locations: 1, accounts: 2 }));
    online.value = true;
    await flushPromises();
    expect(card.find('[data-test="usage-locations"]').text()).toBe('1 / 3');

    apiFetch.mockResolvedValue(status('pro', { products: 120, locations: 2, accounts: 2 }));
    handlers.refreshData();
    await flushPromises();
    expect(card.find('[data-test="usage-locations"]').text()).toBe('2 / 3');
  });

  it('ignores an older request that finishes after a newer one', async () => {
    let finishOld: (value: unknown) => void = () => undefined;
    apiFetch.mockReturnValueOnce(new Promise((resolve) => { finishOld = resolve; }));
    const card = await mountAs('owner');
    apiFetch.mockResolvedValueOnce(status('pro', { products: 120, locations: 2, accounts: 2 }));
    handlers.refreshData();
    await flushPromises();
    finishOld(status('pro', { products: 120, locations: 1, accounts: 2 }));
    await flushPromises();
    expect(card.find('[data-test="usage-locations"]').text()).toBe('2 / 3');
  });

  it('hides itself when the plan status cannot load, so the dashboard still works', async () => {
    apiFetch.mockImplementation(() => Promise.reject(new Error('offline')));
    expect((await mountAs('owner')).find('[data-test="plan-usage"]').exists()).toBe(false);
  });
});
