import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useI18nStore } from '../src/store/i18n';
import ForgotPasswordCard from '../src/components/auth/ForgotPasswordCard.vue';

const reply = (status: number) => ({ ok: status < 400, status, json: async () => ({}) });

function setup(initialEmail = '') {
  const pinia = createPinia();
  setActivePinia(pinia);
  const wrapper = mount(ForgotPasswordCard, {
    props: { initialEmail },
    global: { plugins: [pinia, vuetify] },
  });
  const input = (name: string) => wrapper.find(`[data-test="${name}"] input`);
  const submit = async () => {
    await wrapper.find('form').trigger('submit');
    await flushPromises();
  };
  return { wrapper, input, submit, i18n: useI18nStore() };
}

describe('ForgotPasswordCard', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests a code, then resets the password with the typed code', async () => {
    fetchMock.mockResolvedValueOnce(reply(201)).mockResolvedValueOnce(reply(201));
    const { wrapper, input, submit } = setup('ann@example.com');

    await submit();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/auth\/forgot-password$/);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: 'ann@example.com' });

    await input('reset-code').setValue(' abcd2345 ');
    await input('reset-password').setValue('new-password');
    await input('reset-confirm').setValue('new-password');
    await submit();

    expect(fetchMock.mock.calls[1][0]).toMatch(/\/auth\/reset-password$/);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      email: 'ann@example.com',
      code: 'ABCD2345',
      password: 'new-password',
    });
    expect(wrapper.emitted('done')).toEqual([['ann@example.com']]);
  });

  it('does not call the API when the passwords do not match', async () => {
    fetchMock.mockResolvedValueOnce(reply(201));
    const { wrapper, input, submit, i18n } = setup('ann@example.com');
    await submit();

    await input('reset-code').setValue('ABCD2345');
    await input('reset-password').setValue('new-password');
    await input('reset-confirm').setValue('other-password');
    await submit();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain(i18n.t('auth.reset.mismatch'));
  });

  it('shows the invalid-code message when the server rejects the code', async () => {
    fetchMock.mockResolvedValueOnce(reply(201)).mockResolvedValueOnce(reply(400));
    const { wrapper, input, submit, i18n } = setup('ann@example.com');
    await submit();

    await input('reset-code').setValue('WRONG234');
    await input('reset-password').setValue('new-password');
    await input('reset-confirm').setValue('new-password');
    await submit();

    expect(wrapper.text()).toContain(i18n.t('auth.reset.invalidCode'));
    expect(wrapper.emitted('done')).toBeUndefined();
  });

  it('has a translation for every key it uses', () => {
    const { i18n } = setup();
    const keys = ['title', 'intro', 'sendCode', 'codeSent', 'code', 'newPassword', 'confirmPassword', 'submit', 'success', 'mismatch', 'tooShort', 'invalidCode', 'resend', 'failed'];
    for (const locale of ['en', 'es', 'fr', 'ja', 'ru']) {
      i18n.setLocale(locale);
      for (const key of keys) {
        expect(i18n.t(`auth.reset.${key}`)).not.toBe(`auth.reset.${key}`);
      }
      expect(i18n.t('auth.resetRequired')).not.toBe('auth.resetRequired');
    }
  });
});
