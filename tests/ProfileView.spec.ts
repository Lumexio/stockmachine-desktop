import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import ProfileView from '../src/views/profile/ProfileView.vue';

const apiFetch = vi.fn();
vi.mock('@/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));
vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }), useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));

describe('ProfileView (desktop F-009)', () => {
  beforeEach(() => {
    apiFetch.mockReset();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
  });

  it('keeps the stored photo when only the name is saved', async () => {
    apiFetch.mockImplementation(async (path: string) =>
      path === '/auth/me' ? { data: { name: 'Ann', photo_url: 'data:image/jpeg;base64,abc' } } : { data: [] },
    );
    const pinia = createPinia();
    setActivePinia(pinia);
    const auth = useAuthStore();
    auth.$patch({ accessToken: 't', user: { id: 1, name: 'Ann', email: 'a@x.io', role: 'owner' } as any });

    const wrapper = mount(ProfileView, { global: { plugins: [pinia, vuetify], stubs: { CheckoutModal: true, ChangePasswordCard: true } } });
    await flushPromises();
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const save = apiFetch.mock.calls.find(([path]) => path === '/auth/profile');
    expect(save).toBeDefined();
    expect(JSON.parse(save![1].body)).toEqual({ name: 'Ann' });
  });
});

describe('ProfileView subscription and team administration', () => {
  const members = [
    { id: 1, name: 'Ann', email: 'a@x.io', role: 'owner' },
    { id: 2, name: 'Bea', email: 'b@x.io', role: 'admin' },
    { id: 3, name: 'Cal', email: 'c@x.io', role: 'member' },
  ];
  let api: { send: ReturnType<typeof vi.fn> };

  async function mountAs(id: number, role: string) {
    apiFetch.mockReset();
    apiFetch.mockImplementation(async (path: string) => {
      if (path === '/users') return { data: members.map((m) => ({ ...m })) };
      if (path === '/billing/portal-session') return { data: { url: 'https://billing.stripe.test/p' } };
      return { data: {} };
    });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    vi.stubGlobal('location', { href: '' });
    vi.stubGlobal('confirm', vi.fn(() => true));
    api = { send: vi.fn() };
    vi.stubGlobal('api', api);
    const pinia = createPinia();
    setActivePinia(pinia);
    useAuthStore().$patch({
      accessToken: 't',
      user: { id, name: 'U', email: 'u@x.io', role, account_type: 'team', organization: { plan_id: 'max', account_type: 'team' } } as any,
    });
    const wrapper = mount(ProfileView, { global: { plugins: [pinia, vuetify], stubs: { CheckoutModal: true, ChangePasswordCard: true } } });
    await flushPromises();
    return wrapper;
  }

  it('lets the owner open the Stripe portal and manage everyone but themselves', async () => {
    const wrapper = await mountAs(1, 'owner');

    await wrapper.find('[data-test="manage-subscription"]').trigger('click');
    await flushPromises();
    expect(apiFetch).toHaveBeenCalledWith('/billing/portal-session', { method: 'POST' });
    expect(api.send).toHaveBeenCalledWith('toMain', { type: 'openExternal', url: 'https://billing.stripe.test/p' });

    expect(wrapper.find('[data-test="member-remove-1"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="member-role-2"]').exists()).toBe(true);

    await wrapper.find('[data-test="member-role-3"]').trigger('click');
    await flushPromises();
    expect(apiFetch).toHaveBeenCalledWith('/users/3/role', { method: 'PUT', body: JSON.stringify({ role: 'admin' }) });

    await wrapper.find('[data-test="member-remove-2"]').trigger('click');
    await flushPromises();
    expect(apiFetch).toHaveBeenCalledWith('/users/2', { method: 'DELETE' });
    expect(wrapper.find('[data-test="member-remove-2"]').exists()).toBe(false);
  });

  it('lets an admin remove members only, without billing or role changes', async () => {
    const wrapper = await mountAs(2, 'admin');

    expect(wrapper.find('[data-test="manage-subscription"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="member-role-3"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="member-remove-2"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="member-remove-3"]').exists()).toBe(true);
  });

  it('shows the Supporter badge on supporters and opens the coffee link tagged with the user id', async () => {
    members[2] = { ...members[2], supporter_since: '2026-12-13T00:00:00.000Z' } as any;
    const wrapper = await mountAs(2, 'admin');
    useAuthStore().user!.supporter_since = '2026-12-13T00:00:00.000Z';
    await flushPromises();

    expect(wrapper.find('[data-test="supporter-badge"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Cal');
    expect(wrapper.findAll('.v-chip').some((c) => c.text() === 'Supporter')).toBe(true);

    await wrapper.find('[data-test="buy-coffee"]').trigger('click');
    expect(api.send).toHaveBeenCalledWith('toMain', { type: 'openExternal', url: 'https://buy.stripe.com/aFa3cw4SR4iKerM8TgdnW00?client_reference_id=2' });
  });
});


describe('ProfileView plans and yearly billing (desktop)', () => {
  it('shows the free limits and new prices, and sends the yearly choice to checkout', async () => {
    apiFetch.mockReset().mockImplementation(async (path: string) =>
      path === '/billing/checkout-session' ? { client_secret: 'cs_1' } : { data: [] });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    const pinia = createPinia();
    setActivePinia(pinia);
    useAuthStore().$patch({
      accessToken: 't',
      user: { id: 1, name: 'Ann', email: 'a@x.io', role: 'owner', account_type: 'individual', organization: { plan_id: 'free', account_type: 'individual' } } as any,
    });
    const wrapper = mount(ProfileView, { global: { plugins: [pinia, vuetify], stubs: { CheckoutModal: true, ChangePasswordCard: true } } });
    await flushPromises();

    expect(wrapper.text()).toMatch(/Max Products:\s*100/);
    expect(wrapper.text()).toContain('($5/mo)');
    await wrapper.find('[data-test="billing-interval"]').findAll('button')[1].trigger('click');
    expect(wrapper.text()).toContain('($50/yr)');
    expect(wrapper.text()).toContain('($250/yr)');

    await wrapper.findAll('button').find((b) => b.text().includes('Pro Solo'))!.trigger('click');
    await flushPromises();
    const call = apiFetch.mock.calls.find(([path]) => path === '/billing/checkout-session');
    expect(JSON.parse(call![1].body)).toMatchObject({ target_plan: 'pro', target_account_type: 'individual', interval: 'year' });
  });
});
