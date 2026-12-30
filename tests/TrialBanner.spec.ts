import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import vuetify from '../src/plugins/vuetify';
import { useAuthStore } from '../src/store/auth';
import TrialBanner from '../src/components/auth/TrialBanner.vue';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000 - 60_000).toISOString();

function mountWith(role: string, trialEndsAt: string | null) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useAuthStore().$patch({
    accessToken: 't',
    user: { id: 1, name: 'Ann', email: 'a@x.io', role, organization: { id: 5, name: 'Acme', plan_id: 'pro', account_type: 'team', trial_ends_at: trialEndsAt } } as any,
  });
  return mount(TrialBanner, { global: { plugins: [pinia, vuetify], stubs: { RouterLink: true } } });
}

describe('TrialBanner', () => {
  beforeEach(() => document.body.innerHTML = '');

  it('counts down the Pro trial for owners, and warns in the last days', () => {
    const banner = mountWith('owner', inDays(10)).find('[data-test="trial-banner"]');
    expect(banner.text()).toContain('Pro trial: 10 days left');
    expect(banner.classes()).toContain('text-info');

    const soon = mountWith('admin', inDays(2)).find('[data-test="trial-banner"]');
    expect(soon.classes()).toContain('text-warning');
    expect(mountWith('owner', inDays(1)).text()).toContain('Last day of your Pro trial');
  });

  it('stays hidden for members, paying organisations and ended trials', () => {
    expect(mountWith('member', inDays(10)).find('[data-test="trial-banner"]').exists()).toBe(false);
    expect(mountWith('owner', null).find('[data-test="trial-banner"]').exists()).toBe(false);
    expect(mountWith('owner', new Date(Date.now() - 1000).toISOString()).find('[data-test="trial-banner"]').exists()).toBe(false);
  });
});
