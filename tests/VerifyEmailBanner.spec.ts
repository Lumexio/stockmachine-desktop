import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import { useI18nStore } from '../src/store/i18n';
import VerifyEmailBanner from '../src/components/auth/VerifyEmailBanner.vue';

const reply = (status: number, body: object = {}) => ({ ok: status < 400, status, json: async () => body });

function setup(emailVerified: boolean | undefined) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const auth = useAuthStore();
  auth.accessToken = 'token';
  auth.user = { id: 1, name: 'Ann', email: 'ann@example.com', role: 'owner', org_id: 1, email_verified: emailVerified };
  const wrapper = mount(VerifyEmailBanner, { global: { plugins: [pinia, vuetify] } });
  return { wrapper, auth, i18n: useI18nStore() };
}

describe('VerifyEmailBanner', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stays hidden for confirmed accounts and for servers that do not send the flag', () => {
    expect(setup(true).wrapper.find('[data-test="verify-banner"]').exists()).toBe(false);
    expect(setup(undefined).wrapper.find('[data-test="verify-banner"]').exists()).toBe(false);
  });

  it('confirms the email with the typed code and disappears', async () => {
    fetchMock.mockResolvedValueOnce(reply(201, { data: { email_verified: true } }));
    const { wrapper, auth } = setup(false);

    await wrapper.find('[data-test="verify-code"] input').setValue(' abcd2345 ');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/auth\/verify-email$/);
    expect(JSON.parse(init.body)).toEqual({ code: 'abcd2345' });
    expect(auth.user?.email_verified).toBe(true);
    expect(wrapper.find('[data-test="verify-banner"]').exists()).toBe(false);
  });

  it('shows a translated error for a wrong code and stays open', async () => {
    fetchMock.mockResolvedValueOnce(reply(400, { message: 'Invalid or expired confirmation code' }));
    const { wrapper, i18n } = setup(false);

    await wrapper.find('[data-test="verify-code"] input').setValue('WRONG234');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="verify-error"]').text()).toBe(i18n.t('auth.verify.invalidCode'));
    expect(wrapper.find('[data-test="verify-banner"]').exists()).toBe(true);
  });

  it('asks for a new code, and explains when the server says to wait', async () => {
    fetchMock.mockResolvedValueOnce(reply(201)).mockResolvedValueOnce(reply(429));
    const { wrapper, i18n } = setup(false);

    await wrapper.find('[data-test="verify-resend"]').trigger('click');
    await flushPromises();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/auth\/resend-verification$/);
    expect(wrapper.find('[data-test="verify-info"]').text()).toBe(i18n.t('auth.verify.sent'));

    await wrapper.find('[data-test="verify-resend"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-test="verify-error"]').text()).toBe(i18n.t('auth.verify.resendFailed'));
  });
});
