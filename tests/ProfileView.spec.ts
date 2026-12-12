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
