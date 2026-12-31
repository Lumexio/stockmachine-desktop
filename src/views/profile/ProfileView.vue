<template>
  <v-container class="pa-6" max-width="850">
    <!-- User Profile Details -->
    <v-card v-if="auth.isAuthenticated" class="mb-6">
      <v-card-title class="text-h6 pa-4 d-flex align-center justify-space-between">
        <div class="d-flex align-center ga-3">
          <v-avatar color="primary" size="40">
            <v-img v-if="profileForm.photo_url" :src="profileForm.photo_url" alt="Avatar" />
            <span v-else class="font-weight-bold">{{ userInitials }}</span>
          </v-avatar>
          <div>
            <div class="d-flex align-center ga-2">
              {{ auth.user?.name }}
              <v-chip v-if="auth.user?.supporter_since" color="amber-darken-2" size="x-small" prepend-icon="mdi-coffee" data-test="supporter-badge">
                {{ i18n.t('support.badge') }}
              </v-chip>
            </div>
            <div class="text-caption text-medium-emphasis">{{ auth.user?.email }}</div>
          </div>
        </div>
        <div class="d-flex align-center ga-2">
          <v-btn variant="tonal" size="small" prepend-icon="mdi-coffee" data-test="buy-coffee" @click="buyCoffee">
            {{ i18n.t('support.buyCoffee') }}
          </v-btn>
          <v-chip color="primary" size="small">{{ userAccountType.toUpperCase() }} ACCOUNT</v-chip>
        </div>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <v-form @submit.prevent="updateProfile">
          <v-row class="ga-3 mb-2">
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="profileForm.name"
                :label="i18n.t('auth.name')"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-file-input
                v-model="photoFile"
                accept="image/png, image/jpeg, image/webp"
                label="Profile Photo (Upload)"
                variant="outlined"
                density="comfortable"
                hide-details
                prepend-icon="mdi-camera"
                @change="onFileChange"
              />
            </v-col>
          </v-row>
          <div class="d-flex ga-3 flex-wrap mt-4">
            <v-btn color="primary" type="submit" :loading="savingProfile">
              Save Profile Changes
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>

    <ChangePasswordCard v-if="auth.isAuthenticated" class="mb-6" />

    <!-- Plan & Subscription (Stripe Integration) -->
    <v-card v-if="auth.isAuthenticated" class="mb-6 elevation-1">
      <v-card-title class="text-h6 pa-4 d-flex align-center justify-space-between bg-surface-variant bg-opacity-20">
        <span class="font-weight-bold">Plan & Subscription</span>
        <v-spacer />
        <v-btn
          v-if="canManageSubscription"
          variant="tonal"
          size="small"
          class="mr-2"
          prepend-icon="mdi-credit-card-settings-outline"
          :loading="openingPortal"
          data-test="manage-subscription"
          @click="openBillingPortal"
        >
          {{ i18n.t('billing.manage') }}
        </v-btn>
        <v-chip :color="currentPlan === 'max' ? 'success' : currentPlan === 'pro' ? 'info' : 'warning'" size="small" class="font-weight-bold tracking-tight px-4">
          {{ currentPlan.toUpperCase() }} PLAN
        </v-chip>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-6">
        <v-row class="mb-2" align="stretch">
          <v-col cols="12" md="5">
            <v-card variant="outlined" class="pa-5 h-100 tier-card d-flex flex-column">
              <div class="d-flex justify-space-between align-center mb-4">
                <div class="text-h6 font-weight-bold">Current Limits</div>
                <v-icon color="primary" size="large">mdi-tune-vertical</v-icon>
              </div>
              <v-list density="compact" bg-color="transparent" class="flex-grow-1">
                <v-list-item class="px-0">
                  <template v-slot:prepend><v-icon color="success" size="small" class="mr-3">mdi-check-circle</v-icon></template>
                  <v-list-item-title>Max Products: <strong>{{ PLAN_INFO[planKey].products.toLocaleString() }}</strong></v-list-item-title>
                </v-list-item>
                <v-list-item class="px-0">
                  <template v-slot:prepend><v-icon color="success" size="small" class="mr-3">mdi-check-circle</v-icon></template>
                  <v-list-item-title>Max Locations: <strong>{{ PLAN_INFO[planKey].locations }}</strong></v-list-item-title>
                </v-list-item>
                <v-list-item class="px-0">
                  <template v-slot:prepend><v-icon color="success" size="small" class="mr-3">mdi-check-circle</v-icon></template>
                  <v-list-item-title class="text-wrap">Exports: <strong>{{ currentPlan === 'max' ? 'Excel, CSV, JSON, PDF Reports' : currentPlan === 'pro' ? 'Excel, CSV, JSON' : 'Excel Only' }}</strong></v-list-item-title>
                </v-list-item>
                <v-list-item class="px-0">
                  <template v-slot:prepend><v-icon color="success" size="small" class="mr-3">mdi-check-circle</v-icon></template>
                  <v-list-item-title>Team Accounts: <strong>{{ PLAN_INFO[planKey].accounts }} Accounts</strong></v-list-item-title>
                </v-list-item>
              </v-list>
              <div class="mt-4">
                <v-btn
                  v-if="userAccountType === 'individual'"
                  color="primary"
                  variant="outlined"
                  size="small"
                  block
                  class=""
                  @click="switchAccountType('team')"
                >
                  Switch to Organization Account
                </v-btn>
              </div>
            </v-card>
          </v-col>

          <v-col cols="12" md="7">
            <v-card class="pa-1 h-100  elevation-4 d-flex">
              <div class="pa-4 flex-fill w-75 d-flex flex-column">
                <div class="d-flex align-start mb-2">
                  <div>
                    <div class="text-h5 font-weight-black tracking-tight bg-clip-text text-primary">Upgrade Plan</div>
                    <div class="text-caption text-medium-emphasis mb-4">
                      Unlock higher limits and advanced analytics features instantly.
                    </div>
                  </div>
                  <v-icon color="primary" size="x-large">mdi-rocket-launch</v-icon>
                </div>

                <div class="d-flex flex-column ga-3 flex-grow-1 justify-center">
                  <v-btn-toggle v-if="currentPlan !== 'max'" v-model="yearly" mandatory density="compact" variant="outlined" divided class="align-self-center" data-test="billing-interval">
                    <v-btn :value="false">Monthly</v-btn>
                    <v-btn :value="true">Yearly · 2 months free</v-btn>
                  </v-btn-toggle>
                  <div v-if="currentPlan === 'free'" class="d-flex flex-column ga-2">
                    <v-btn
                      color="info"
                      size="large"
                      variant="tonal"
                      class=" font-weight-bold w-100"
                      @click="triggerStripeCheckout('pro', 'individual', yearly ? 'year' : 'month')"
                    >
                      Upgrade to Pro Solo <span class="ml-1 opacity-70">{{ priceLabel('pro', 'solo') }}</span>
                    </v-btn>
                    <v-btn
                      color="info"
                      size="large"
                      variant="tonal"
                      class=" font-weight-bold w-100"
                      @click="triggerStripeCheckout('pro', 'team', yearly ? 'year' : 'month')"
                    >
                      Upgrade to Pro Team <span class="ml-1 opacity-70">{{ priceLabel('pro', 'team') }}</span>
                    </v-btn>
                  </div>

                  <div v-if="currentPlan !== 'max'" class="d-flex flex-column ga-2 mt-2">
                    <v-btn
                      color="primary"
                      size="large"
                      class="font-weight-bold w-100"
                      @click="triggerStripeCheckout('max', 'individual', yearly ? 'year' : 'month')"
                    >
                      Upgrade to Max Solo <span class="ml-1 opacity-90">{{ priceLabel('max', 'solo') }}</span>
                      <v-icon right size="small" class="ml-2">mdi-star-four-points</v-icon>
                    </v-btn>
                    <v-btn
                      color="primary"
                      size="large"
                      class="font-weight-bold w-100"
                      @click="triggerStripeCheckout('max', 'team', yearly ? 'year' : 'month')"
                    >
                      Upgrade to Max Team <span class="ml-1 opacity-90">{{ priceLabel('max', 'team') }}</span>
                      <v-icon right size="small" class="ml-2">mdi-star-four-points</v-icon>
                    </v-btn>
                  </div>

                  <div v-if="currentPlan === 'max'" class="d-flex align-center justify-center py-8 text-success font-weight-bold text-h6 tracking-tight">
                    <v-icon left size="large" class="mr-2">mdi-check-decagram</v-icon>
                    You have the Max Plan!
                  </div>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Team Administration (Visible ONLY for Team Accounts & Owner/Admin) -->
    <v-card v-if="auth.isAuthenticated && userAccountType === 'team' && isOwnerOrAdmin" class="mb-6">
      <v-card-title class="text-h6 pa-4 d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <span>Team Member Administration</span>
          <v-chip color="info" size="small" class="ml-3">{{ teamMembers.length }} Members</v-chip>
        </div>
        <v-btn color="primary" size="small" prepend-icon="mdi-account-plus" @click="inviteModalOpen = true">
          Invite Member
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <v-table density="compact">
          <thead>
            <tr>
              <th class="text-left">Name</th>
              <th class="text-left">Email</th>
              <th class="text-left">Role</th>
              <th class="text-right">{{ i18n.t('team.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in teamMembers" :key="member.id">
              <td>
                {{ member.name }}
                <v-chip v-if="member.supporter_since" color="amber-darken-2" size="x-small" class="ml-1" prepend-icon="mdi-coffee">
                  {{ i18n.t('support.badge') }}
                </v-chip>
              </td>
              <td>{{ member.email }}</td>
              <td>
                <v-chip size="x-small" :color="member.role === 'owner' ? 'primary' : 'secondary'">
                  {{ member.role }}
                </v-chip>
              </td>
              <td class="text-right">
                <template v-if="canManageMember(member)">
                  <v-btn
                    v-if="auth.user?.role === 'owner'"
                    variant="text"
                    size="small"
                    :data-test="`member-role-${member.id}`"
                    @click="changeMemberRole(member, member.role === 'admin' ? 'member' : 'admin')"
                  >
                    {{ i18n.t(member.role === 'admin' ? 'team.makeMember' : 'team.makeAdmin') }}
                  </v-btn>
                  <v-btn variant="text" size="small" color="error" :data-test="`member-remove-${member.id}`" @click="removeMember(member)">
                    {{ i18n.t('team.remove') }}
                  </v-btn>
                </template>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>

    <!-- Section: Account Actions -->
    <v-card v-if="auth.isAuthenticated">
      <v-card-title class="text-h6 pa-4">{{ i18n.t('settings.account') }}</v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <!-- Owners and admins get the Monday summary email. -->
        <WeeklyDigestSwitch v-if="isOwnerOrAdmin" class="mb-4" />
        <div class="d-flex ga-3 flex-wrap">
          <v-btn color="error" variant="tonal" prepend-icon="mdi-logout" @click="logout">
            {{ i18n.t('auth.logout') }}
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <CheckoutModal
      v-model="checkoutModalOpen"
      :clientSecret="checkoutClientSecret"
      @closed="onCheckoutClosed"
      @success="onCheckoutSuccess"
    />

    <!-- Invite Member Modal -->
    <v-dialog v-model="inviteModalOpen" max-width="500">
      <v-card>
        <v-card-title class="text-h6 pa-4 d-flex justify-space-between align-center">
          Invite a Team Member
          <v-btn icon="mdi-close" variant="text" size="small" @click="inviteModalOpen = false"></v-btn>
        </v-card-title>
        <v-card-text class="pa-6">
          <v-form @submit.prevent="sendInvite" ref="inviteFormRef">
            <p class="text-body-2 mb-4">
              Send an email invitation. They will receive a 6-character code to join your team.
            </p>
            <v-text-field
              v-model="inviteForm.email"
              label="Email Address"
              type="email"
              variant="outlined"
              density="comfortable"
              class="mb-3"
              required
            />
            <v-select
              v-model="inviteForm.role"
              :items="[{title: 'Member', value: 'member'}, {title: 'Admin', value: 'admin'}]"
              label="Role"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              required
            />
            <v-alert v-if="inviteSuccess" type="success" variant="tonal" class="mb-4 text-caption">
              Invitation sent successfully! Code: <strong>{{ inviteCode }}</strong>
              <div v-if="invitePreviewUrl" class="mt-2">
                <a :href="invitePreviewUrl" target="_blank">View Test Email</a>
              </div>
            </v-alert>
            <v-alert v-if="inviteError" type="error" variant="tonal" class="mb-4 text-caption">
              {{ inviteError }}
            </v-alert>
            <div class="d-flex justify-end ga-2 mt-4">
              <v-btn variant="text" @click="inviteModalOpen = false">Cancel</v-btn>
              <v-btn color="primary" type="submit" :loading="sendingInvite">Send Invite</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18nStore } from '@/store/i18n';
import { useAuthStore } from '@/store/auth';
import { apiFetch } from '@/api/custom-fetch';
import { getQueueLength, clearAllQueued } from '@/api/indexeddb';
import CheckoutModal from './CheckoutModal.vue';
import WeeklyDigestSwitch from '@/components/plan/WeeklyDigestSwitch.vue';
import ChangePasswordCard from '@/components/auth/ChangePasswordCard.vue';

const route = useRoute();
const router = useRouter();
const i18n = useI18nStore();
const auth = useAuthStore();

const savingProfile = ref(false);
const checkoutModalOpen = ref(false);
const checkoutClientSecret = ref<string | null>(null);
const activeTargetPlan = ref<'pro' | 'max' | null>(null);
const activeTargetAccountType = ref<'individual' | 'team' | null>(null);
const teamMembers = ref<Array<{ id: number; name: string; email: string; role: string; supporter_since?: string | null }>>([]);

const inviteFormRef = ref(null);
const inviteModalOpen = ref(false);
const sendingInvite = ref(false);
const inviteSuccess = ref(false);
const inviteCode = ref('');
const invitePreviewUrl = ref('');
const inviteError = ref('');
const inviteForm = ref({ email: '', role: 'member' });

// Only a photo the user picked or cleared is sent, so a failed profile load can never erase it.
const photoChanged = ref(false);
const profileForm = ref({
  name: auth.user?.name || '',
  photo_url: '',
});

const photoFile = ref<File[]>([]);

const userInitials = computed(() => {
  const name = auth.user?.name || '';
  return name.slice(0, 2).toUpperCase() || 'US';
});

const userAccountType = computed(() => {
  return auth.user?.account_type || 'team';
});

const currentPlan = computed(() => {
  return auth.user?.organization?.plan_id || 'free';
});

const isOwnerOrAdmin = computed(() => {
  return auth.user?.role === 'owner' || auth.user?.role === 'admin';
});

onMounted(async () => {
  if (auth.isAuthenticated) {
    fetchProfile();
    if (userAccountType.value === 'team' && isOwnerOrAdmin.value) {
      fetchTeamMembers();
    }

    // Stripe automatic checkout integration
    const plan = route.query.plan as string;
    const type = route.query.type as string;
    if (plan && type && (plan === 'pro' || plan === 'max')) {
      // If we returned from Stripe checkout and we have the session id, we can apply upgrade.
      const sessionId = route.query.session_id as string;
      if (sessionId) {
        applyUpgradeAfterCheckout(plan as 'pro' | 'max', type as 'individual' | 'team', sessionId);
      } else {
        // If we arrived from the SPA landing page, trigger the checkout modal
        triggerStripeCheckout(plan as 'pro' | 'max', type as 'individual' | 'team');
      }
      router.replace({ query: {} }); // clear params
    }
  }
});

async function applyUpgradeAfterCheckout(targetPlan: 'pro' | 'max', targetAccountType: 'individual' | 'team', sessionId: string) {
  try {
    await apiFetch('/billing/upgrade', {
      method: 'POST',
      body: JSON.stringify({ plan_id: targetPlan, account_type: targetAccountType }), // In a real app we'd pass sessionId and verify via webhook or backend API
    });
    await auth.fetchUser();
    alert('Subscription upgraded successfully!');
  } catch (e) {
    console.error('Failed to apply upgrade:', e);
  }
}

async function fetchProfile() {
  try {
    const me = ((await apiFetch('/auth/me')) as { data?: { name?: string; photo_url?: string } }).data;
    if (me) {
      profileForm.value.name = me.name || auth.user?.name || '';
      profileForm.value.photo_url = me.photo_url || '';
    }
  } catch (e) {
    // fallback
  }
}

function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 512;
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) {
          height = (MAX_WIDTH / width) * height;
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        profileForm.value.photo_url = canvas.toDataURL('image/jpeg', 0.6);
        photoChanged.value = true;
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  } else {
    profileForm.value.photo_url = '';
    photoChanged.value = true;
  }
}

// Stripe's customer portal handles cancelling, card changes and invoices; only the owner pays.
const openingPortal = ref(false);
const canManageSubscription = computed(() => auth.user?.role === 'owner' && currentPlan.value !== 'free');

async function openBillingPortal() {
  openingPortal.value = true;
  try {
    const url = ((await apiFetch('/billing/portal-session', { method: 'POST' })) as { data: { url: string } }).data.url;
    (window as any).api.send('toMain', { type: 'openExternal', url });
  } catch {
    alert(i18n.t('billing.portalFailed'));
  } finally {
    openingPortal.value = false;
  }
}

/** Owners manage everyone but themselves; admins manage members. The server enforces the same rules. */
function canManageMember(member: { id: number; role: string }) {
  if (member.role === 'owner' || member.id === auth.user?.id) return false;
  return auth.user?.role === 'owner' || (auth.user?.role === 'admin' && member.role === 'member');
}

async function changeMemberRole(member: { id: number; role: string }, role: 'admin' | 'member') {
  try {
    await apiFetch(`/users/${member.id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });
    member.role = role;
  } catch {
    alert(i18n.t('team.changeFailed'));
  }
}

async function removeMember(member: { id: number; name: string }) {
  if (!confirm(i18n.t('team.removeConfirm', { name: member.name }))) return;
  try {
    await apiFetch(`/users/${member.id}`, { method: 'DELETE' });
    teamMembers.value = teamMembers.value.filter((m) => m.id !== member.id);
  } catch {
    alert(i18n.t('team.changeFailed'));
  }
}

/** Same payment link as the website footer, tagged with the user id (no email in the address) so the backend can match the payment. */
const SUPPORT_LINK = 'https://buy.stripe.com/aFa3cw4SR4iKerM8TgdnW00';
function buyCoffee() {
  const url = `${SUPPORT_LINK}?client_reference_id=${auth.user?.id ?? ''}`;
  (window as any).api.send('toMain', { type: 'openExternal', url });
}

async function fetchTeamMembers() {
  try {
    const res = (await apiFetch('/users')) as { data?: Array<any> };
    if (res?.data) {
      teamMembers.value = res.data;
    }
  } catch (e) {
    // fallback
  }
}

async function updateProfile() {
  savingProfile.value = true;
  try {
    const { name, photo_url } = profileForm.value;
    await apiFetch('/auth/profile', {
      method: 'POST',
      body: JSON.stringify(photoChanged.value ? { name, photo_url } : { name }),
    });
    photoChanged.value = false;
    await auth.fetchUser();
  } catch (e) {
    console.error(e);
  } finally {
    savingProfile.value = false;
  }
}

// Same limits and prices as the backend's PLAN_LIMITS (it enforces them); a year costs 10 months.
const PLAN_INFO = {
  free: { products: 100, locations: 1, accounts: 1, solo: 0, team: 0 },
  pro: { products: 1000, locations: 3, accounts: 10, solo: 5, team: 9 },
  max: { products: 5000, locations: 10, accounts: 50, solo: 15, team: 25 },
} as const;
const YEAR_MONTHS = 10;
const yearly = ref(false);
const planKey = computed(() => (currentPlan.value in PLAN_INFO ? currentPlan.value : 'free') as keyof typeof PLAN_INFO);
function priceLabel(plan: 'pro' | 'max', type: 'solo' | 'team') {
  const monthly = PLAN_INFO[plan][type];
  return yearly.value ? '($' + monthly * YEAR_MONTHS + '/yr)' : '($' + monthly + '/mo)';
}

async function triggerStripeCheckout(targetPlan: 'pro' | 'max', targetAccountType: 'individual' | 'team', interval: 'month' | 'year' = 'month') {
  activeTargetPlan.value = targetPlan;
  activeTargetAccountType.value = targetAccountType;
  try {
    const res = (await apiFetch('/billing/checkout-session', {
      method: 'POST',
      body: JSON.stringify({
        target_plan: targetPlan,
        target_account_type: targetAccountType,
        interval,
        return_url: 'https://stockmachine.online/app/return' // Fallback for backend validation
      }),
    })) as { checkout_url?: string; client_secret?: string };
    if (res?.client_secret) {
      checkoutClientSecret.value = res.client_secret;
      checkoutModalOpen.value = true;
    }
  } catch (e: any) {
    console.error(e);
    if (e.message?.includes('EMAIL_NOT_VERIFIED')) return alert(i18n.t('auth.verify.required'));
    alert('Failed to initialize Stripe checkout. Ensure your backend is running and your Stripe API keys are valid. Error: ' + (e.message || 'Unknown error'));
  }
}

function onCheckoutClosed() {
  checkoutClientSecret.value = null;
  activeTargetPlan.value = null;
  activeTargetAccountType.value = null;
}

async function onCheckoutSuccess() {
  if (activeTargetPlan.value && activeTargetAccountType.value) {
    await applyUpgradeAfterCheckout(activeTargetPlan.value, activeTargetAccountType.value, 'embedded-success');
    checkoutModalOpen.value = false;
  }
}

async function switchAccountType(targetType: 'individual' | 'team') {
  try {
    await apiFetch('/auth/profile', {
      method: 'POST',
      body: JSON.stringify({ account_type: targetType }),
    });
    await auth.fetchUser();
    if (targetType === 'team' && isOwnerOrAdmin.value) {
      fetchTeamMembers();
    }
  } catch (e) {
    console.error(e);
  }
}

async function sendInvite() {
  inviteSuccess.value = false;
  inviteError.value = '';
  sendingInvite.value = true;

  try {
    const res = await apiFetch('/invitations', {
      method: 'POST',
      body: JSON.stringify(inviteForm.value),
    });
    inviteSuccess.value = true;
    inviteForm.value.email = '';

    // In development mode with Ethereal mail, we might return the code/previewUrl directly
    if (res && typeof res === 'object') {
      const data = res as any;
      if (data.preview_url) {
        invitePreviewUrl.value = data.preview_url;
      }
    }

    // Auto close modal after a few seconds if successful
    setTimeout(() => {
      if (inviteModalOpen.value && inviteSuccess.value) {
         inviteModalOpen.value = false;
         inviteSuccess.value = false;
         invitePreviewUrl.value = '';
      }
    }, 4000);
  } catch (e: any) {
    console.error(e);
    inviteError.value = e.message?.includes('EMAIL_NOT_VERIFIED')
      ? i18n.t('auth.verify.required')
      : e.message || 'Failed to send invitation.';
  } finally {
    sendingInvite.value = false;
  }
}

async function logout(): Promise<void> {
  const pending = await getQueueLength();
  if (pending > 0) {
    if (!window.confirm('You have unsynced offline data. Logging out will discard these changes. Continue?')) {
      return;
    }
    await clearAllQueued();
  }
  auth.logout();
  router.push('/login');
}
</script>

<style scoped>
.tracking-tight {
  letter-spacing: -0.025em !important;
}

/* Plans sit side by side as quiet outlined panels; the main buttons carry the emphasis. */
.tier-card {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16) !important;
}
</style>

