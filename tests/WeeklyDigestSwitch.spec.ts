import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import WeeklyDigestSwitch from '../src/components/plan/WeeklyDigestSwitch.vue';

const apiFetch = vi.fn();
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));

async function mountWith(weekly_digest?: boolean) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const auth = useAuthStore();
  auth.$patch({ accessToken: 't', user: { id: 1, name: 'A', email: 'a@x.io', role: 'owner', org_id: 1, weekly_digest } as any });
  const wrapper = mount(WeeklyDigestSwitch, { global: { plugins: [pinia, vuetify] } });
  await flushPromises();
  return Object.assign(wrapper, { auth });
}

const input = (w: Awaited<ReturnType<typeof mountWith>>) => w.find('input[type="checkbox"]');

describe('WeeklyDigestSwitch', () => {
  beforeEach(() => { apiFetch.mockReset(); });

  it('is on unless the profile says otherwise, and saves the change', async () => {
    apiFetch.mockResolvedValue({});
    const toggle = await mountWith(undefined);
    expect((input(toggle).element as HTMLInputElement).checked).toBe(true);

    await input(toggle).setValue(false);
    await flushPromises();
    expect(apiFetch).toHaveBeenCalledWith('/auth/profile', { method: 'POST', body: JSON.stringify({ weekly_digest: false }) });
    expect(toggle.auth.user?.weekly_digest).toBe(false); // stored even if a later profile refresh fails
    expect((input(toggle).element as HTMLInputElement).checked).toBe(false);
  });

  it('follows the stored preference when another screen changes it', async () => {
    const toggle = await mountWith(true);
    toggle.auth.user!.weekly_digest = false;
    await flushPromises();
    expect((input(toggle).element as HTMLInputElement).checked).toBe(false);
  });

  it('goes back to the saved state when saving fails', async () => {
    apiFetch.mockRejectedValue(new Error('offline'));
    const toggle = await mountWith(false);
    expect((input(toggle).element as HTMLInputElement).checked).toBe(false);

    await input(toggle).setValue(true);
    await flushPromises();
    expect((input(toggle).element as HTMLInputElement).checked).toBe(false);
  });
});
