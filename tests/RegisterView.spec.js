import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import RegisterView from '../src/views/auth/RegisterView.vue';

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../src/api/custom-fetch', () => ({ apiFetch: vi.fn() }));

describe('RegisterView legal consent', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.api = { send: vi.fn() };
  });

  it('names the Terms of Service and Privacy Policy and opens them in the system browser', async () => {
    const consent = mount(RegisterView, { global: { plugins: [vuetify] } }).get('[data-test="legal-consent"]');
    expect(consent.text()).toBe('By creating an account you accept the Terms of Service and the Privacy Policy.');

    const [terms, privacy] = consent.findAll('a');
    await terms.trigger('click');
    await privacy.trigger('click');
    expect(window.api.send.mock.calls).toEqual([
      ['toMain', { type: 'openExternal', url: 'https://www.stockmachine.online/terms' }],
      ['toMain', { type: 'openExternal', url: 'https://www.stockmachine.online/privacy' }],
    ]);
  });
});
