import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useI18nStore } from '../src/store/i18n';
import { useAuthStore } from '../src/store/auth';
import ChangePasswordCard from '../src/components/auth/ChangePasswordCard.vue';

const apiFetch = vi.fn();
vi.mock('@/api/custom-fetch', () => ({ apiFetch: (...args: unknown[]) => apiFetch(...args) }));

async function fillAndSubmit(current: string, next: string, confirm = next) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const wrapper = mount(ChangePasswordCard, { global: { plugins: [pinia, vuetify] } });
  await wrapper.find('[data-test="current-password"] input').setValue(current);
  await wrapper.find('[data-test="new-password"] input').setValue(next);
  await wrapper.find('[data-test="confirm-password"] input').setValue(confirm);
  await wrapper.find('form').trigger('submit');
  await flushPromises();
  return { wrapper, i18n: useI18nStore() };
}

describe('ChangePasswordCard', () => {
  beforeEach(() => apiFetch.mockReset());

  it('sends the current and new password', async () => {
    apiFetch.mockResolvedValueOnce({});
    const { wrapper, i18n } = await fillAndSubmit('old-password', 'new-password');

    expect(apiFetch).toHaveBeenCalledWith('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: 'old-password', newPassword: 'new-password' }),
    });
    expect(wrapper.text()).toContain(i18n.t('auth.changePassword.success'));
  });

  it('keeps this device signed in with the new tokens the server returns', async () => {
    apiFetch.mockResolvedValueOnce({ data: { access_token: 'new-access', refresh_token: 'new-refresh' } });
    await fillAndSubmit('old-password', 'new-password');

    const auth = useAuthStore();
    expect(auth.accessToken).toBe('new-access');
    expect(auth.refreshToken).toBe('new-refresh');
  });

  it('rejects a short or mismatched new password before calling the API', async () => {
    const short = await fillAndSubmit('old-password', 'short');
    expect(short.wrapper.text()).toContain(short.i18n.t('auth.reset.tooShort'));

    const mismatch = await fillAndSubmit('old-password', 'new-password', 'other-password');
    expect(mismatch.wrapper.text()).toContain(mismatch.i18n.t('auth.reset.mismatch'));
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('says so when the current password is wrong instead of failing silently', async () => {
    apiFetch.mockRejectedValueOnce(new Error('Current password is incorrect'));
    const { wrapper, i18n } = await fillAndSubmit('wrong', 'new-password');

    expect(wrapper.text()).toContain(i18n.t('auth.changePassword.wrongCurrent'));
  });
});
