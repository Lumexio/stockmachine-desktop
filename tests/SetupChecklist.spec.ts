import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { ref } from 'vue';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import SetupChecklist from '../src/components/plan/SetupChecklist.vue';

const apiFetch = vi.fn();
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));
const online = ref(true);
vi.mock('../src/composables/use-connectivity', () => ({ useConnectivity: () => ({ isOnline: online }) }));
const handlers: Record<string, () => void> = {};
const eventBus = { on: (e: string, f: () => void) => { handlers[e] = f; }, off: (e: string) => { delete handlers[e]; } };

const steps = (done: string[], locked: string[] = []) =>
  ['product', 'stockEntry', 'labels', 'teammate', 'mercadolibre'].map((key) => ({ key, done: done.includes(key), locked: locked.includes(key) }));

async function mountAs(role: string | null) {
  const pinia = createPinia();
  setActivePinia(pinia);
  if (role) useAuthStore().$patch({ accessToken: 't', user: { id: 1, name: 'A', email: 'a@x.io', role } as any });
  const wrapper = mount(SetupChecklist, { global: { plugins: [pinia, vuetify], stubs: { RouterLink: true }, provide: { eventBus } } });
  await flushPromises();
  return wrapper;
}

describe('SetupChecklist', () => {
  beforeEach(() => { apiFetch.mockReset(); online.value = true; }); // braces: a function returned here would run as cleanup

  it('lists the steps with progress, and links open steps to where they are done', async () => {
    apiFetch.mockResolvedValue({ data: { show: true, steps: steps(['product']) } });
    const card = await mountAs('owner');
    expect(apiFetch).toHaveBeenCalledWith('/dashboard/onboarding');
    expect(card.find('[data-test="setup-progress"]').text()).toBe('1 of 5 done');
    expect(card.find('[data-test="setup-product-go"]').exists()).toBe(false); // done steps need no button
    // Mercado Libre is connected on the web, so desktop opens it in the browser.
    const send = vi.fn();
    (window as any).api = { send };
    await card.find('[data-test="setup-mercadolibre-go"]').trigger('click');
    expect(send).toHaveBeenCalledWith('toMain', { type: 'openExternal', url: 'https://app.stockmachine.online/settings' });
  });

  it('marks paid steps Pro, sends them to the plans, and leaves them out of the count', async () => {
    apiFetch.mockResolvedValue({ data: { show: true, steps: steps(['product'], ['teammate', 'mercadolibre']) } });
    const card = await mountAs('admin');
    expect(card.find('[data-test="setup-progress"]').text()).toBe('1 of 3 done');
    expect(card.find('[data-test="setup-teammate"]').text()).toContain('Pro');
    expect(card.findComponent<any>('[data-test="setup-teammate-go"]').props('to')).toBe('/profile');
  });

  it('stays hidden when finished, for members, and if it cannot load', async () => {
    apiFetch.mockResolvedValue({ data: { show: false, steps: steps(['product', 'stockEntry', 'labels', 'teammate', 'mercadolibre']) } });
    expect((await mountAs('owner')).find('[data-test="setup-checklist"]').exists()).toBe(false);

    apiFetch.mockClear();
    expect((await mountAs('member')).find('[data-test="setup-checklist"]').exists()).toBe(false);
    expect(apiFetch).not.toHaveBeenCalled();

    apiFetch.mockImplementation(() => Promise.reject(new Error('offline')));
    expect((await mountAs('owner')).find('[data-test="setup-checklist"]').exists()).toBe(false);
  });

  it('never calls the server offline or without a session, and reloads when the dashboard refreshes', async () => {
    await mountAs(null);
    online.value = false;
    await mountAs('owner');
    expect(apiFetch).not.toHaveBeenCalled();

    online.value = true;
    apiFetch.mockResolvedValue({ data: { show: true, steps: steps([]) } });
    const card = await mountAs('owner');
    apiFetch.mockResolvedValue({ data: { show: true, steps: steps(['product']) } });
    handlers.refreshData();
    await flushPromises();
    expect(card.find('[data-test="setup-progress"]').text()).toBe('1 of 5 done');

    // Back from the browser after connecting Mercado Libre on the web.
    apiFetch.mockResolvedValue({ data: { show: true, steps: steps(['product', 'mercadolibre']) } });
    window.dispatchEvent(new Event('focus'));
    await flushPromises();
    expect(card.find('[data-test="setup-progress"]').text()).toBe('2 of 5 done');
  });
});
