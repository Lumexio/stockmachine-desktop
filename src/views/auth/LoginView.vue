<template>
  <v-container
    class="d-flex align-center justify-center"
    style="min-height: 100vh"
  >
    <v-card width="480" class="pa-2">
      <v-card-title class="d-flex align-center justify-center gap-2 pa-6 pb-2">
        <v-icon color="primary" size="28">mdi-package-variant-closed</v-icon>
        <span class="text-h5 font-weight-bold text-primary">{{
          i18n.t('app.title')
        }}</span>
      </v-card-title>
      <v-card-text class="pt-4">
        <v-form ref="formRef" @submit.prevent="submit">
          <v-text-field
            v-model="email"
            :label="i18n.t('auth.email')"
            type="email"
            variant="outlined"
            density="comfortable"
            :rules="[(v) => !!v || i18n.t('forms.validation.required')]"
            class="mb-4"
          />
          <v-text-field
            v-model="password"
            :label="i18n.t('auth.password')"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword"
            variant="outlined"
            density="comfortable"
            :rules="[(v) => !!v || i18n.t('forms.validation.required')]"
            class="mb-1"
          />
          <div class="d-flex justify-end mb-4">
            <v-btn variant="text" size="x-small" data-test="forgot-password" @click="forgotOpen = true">
              {{ i18n.t('auth.forgotPassword') }}
            </v-btn>
          </div>
          <v-alert v-if="notice" type="success" density="compact" class="mb-4" closable @click:close="notice = ''">
            {{ notice }}
          </v-alert>
          <v-alert
            v-if="error"
            type="error"
            density="compact"
            class="mb-4"
            closable
            @click:close="error = null"
          >
            {{ error }}
          </v-alert>
          <v-btn
            type="submit"
            color="primary"
            block
            size="large"
            :loading="loading"
          >
            {{ i18n.t('auth.login') }}
          </v-btn>
        </v-form>
      </v-card-text>
      <v-card-actions class="flex-column pa-4 pt-0 gap-2">
        <v-btn variant="text" size="small" @click="router.push('/register')">
          {{ i18n.t('auth.noAccount') }}
        </v-btn>
        <v-btn variant="text" size="small" @click="continueOffline">
          {{ i18n.t('auth.continueOffline') }}
        </v-btn>
        <v-divider class="w-100 my-2" />
        <v-btn color="secondary" variant="tonal" size="small" block @click="inviteModalOpen = true">
          Got an invite code?
        </v-btn>
      </v-card-actions>
    </v-card>

    <v-dialog v-model="forgotOpen" max-width="440">
      <ForgotPasswordCard :initial-email="email" @close="forgotOpen = false" @done="onPasswordReset" />
    </v-dialog>

    <!-- Invite Code Dialog -->
    <v-dialog v-model="inviteModalOpen" max-width="400">
      <v-card>
        <v-card-title class="text-h6 pa-4 bg-primary text-white">Accept Invitation</v-card-title>
        <v-card-text class="pa-6">
          <p class="text-body-2 mb-4">Enter the 6-character invite code you received via email.</p>
          <v-text-field
            v-model="inviteCodeInput"
            label="Invite Code"
            variant="outlined"
            density="comfortable"
            class="mb-2"
            autofocus
            @keyup.enter="validateInviteCode"
          />
          <v-alert v-if="inviteError" type="error" variant="tonal" class="mb-4 text-caption">
            {{ inviteError }}
          </v-alert>
          <v-alert v-if="inviteSuccessMsg" type="success" variant="tonal" class="mb-4 text-caption">
            {{ inviteSuccessMsg }}
          </v-alert>
          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn variant="text" @click="inviteModalOpen = false">Cancel</v-btn>
            <v-btn color="primary" @click="validateInviteCode" :loading="validatingInvite">Verify</v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
    <!-- Conflict Modal -->
    <v-dialog v-model="conflictModalOpen" max-width="500" persistent>
      <v-card>
        <v-card-title class="text-h6 pa-4 bg-warning text-white">Unsaved Offline Data Detected</v-card-title>
        <v-card-text class="pa-6">
          <p class="text-body-2 mb-4">You have data created locally. Logging into an account will overwrite your local workspace.</p>
          <p class="text-body-2 mb-4 font-weight-bold">Do you want to export a backup before logging in?</p>
        </v-card-text>
        <v-card-actions class="d-flex justify-end gap-2 pa-4">
          <v-btn variant="text" @click="conflictModalOpen = false">Cancel</v-btn>
          <v-btn color="error" variant="tonal" @click="proceedWithLogin" :loading="loading">Discard & Login</v-btn>
          <v-btn color="success" variant="elevated" @click="exportLocalBackup" :loading="exportingBackup" prepend-icon="mdi-download">Export Backup (.xlsx)</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../../store/auth';
  import { useI18nStore } from '../../store/i18n';
  import { apiFetch } from '../../api/custom-fetch';
  import { getAll, clearAll, clearAllQueued } from '../../api/indexeddb';
  import * as XLSX from 'xlsx';
  import ForgotPasswordCard from '../../components/auth/ForgotPasswordCard.vue';

  const router = useRouter();
  const auth = useAuthStore();
  const i18n = useI18nStore();

  const formRef = ref(null);
  const email = ref('');
  const password = ref('');
  const showPassword = ref(false);
  const loading = ref(false);
  const error = ref(null);
  const notice = ref('');
  const forgotOpen = ref(false);

  function onPasswordReset(resetEmail) {
    forgotOpen.value = false;
    email.value = resetEmail;
    password.value = '';
    error.value = null;
    notice.value = i18n.t('auth.reset.success');
  }

  const inviteModalOpen = ref(false);
  const inviteCodeInput = ref('');
  const validatingInvite = ref(false);
  const inviteError = ref('');
  const inviteSuccessMsg = ref('');

  const conflictModalOpen = ref(false);
  const exportingBackup = ref(false);

  onMounted(() => {
    // If there is already a pending code, show it in the UI maybe, but usually it's handled automatically after login
  });

  async function validateInviteCode() {
    if (!inviteCodeInput.value) return;
    validatingInvite.value = true;
    inviteError.value = '';
    inviteSuccessMsg.value = '';
    
    try {
      const res = await apiFetch(`/invitations/${inviteCodeInput.value}`);
      if (res && res.organization_name) {
        auth.setPendingInviteCode(inviteCodeInput.value);
        inviteSuccessMsg.value = `You've been invited to ${res.organization_name}! Please log in or register to join.`;
        // Pre-fill email if they haven't typed one
        if (!email.value && res.email) {
          email.value = res.email;
        }
        
        setTimeout(() => {
          inviteModalOpen.value = false;
        }, 2500);
      }
    } catch (e) {
      inviteError.value = e.message || 'Invalid or expired invite code.';
    } finally {
      validatingInvite.value = false;
    }
  }

  async function submit() {
    const { valid } = await formRef.value.validate();
    if (!valid) return;

    try {
      // Check for local data
      const localProducts = await getAll('products');
      if (localProducts && localProducts.length > 0) {
        conflictModalOpen.value = true;
        return;
      }
    } catch (e) {
      console.warn('Failed to check local db', e);
    }

    proceedWithLogin();
  }

  async function proceedWithLogin() {
    loading.value = true;
    error.value = null;
    try {
      await auth.login(email.value, password.value);
      // Only after a successful login: a failed attempt must not wipe the offline workspace.
      await clearAll('products');
      // Another account's queued changes must not be sent with this account's token.
      if (auth.queueOwnerId !== null && auth.queueOwnerId !== auth.user?.id) await clearAllQueued();
      auth.queueOwnerId = auth.user?.id ?? null;
      router.push(router.currentRoute.value.query.redirect || '/');
    } catch (e) {
      if (e.message === 'PASSWORD_RESET_REQUIRED') {
        // Account from before the move off Appwrite whose old password can no longer be checked.
        error.value = i18n.t('auth.resetRequired');
        forgotOpen.value = true;
      } else {
        error.value =
          e.message.includes('401') || e.message.includes('Invalid')
            ? i18n.t('auth.invalidCredentials')
            : e.message;
      }
    } finally {
      loading.value = false;
      conflictModalOpen.value = false;
    }
  }

  async function exportLocalBackup() {
    exportingBackup.value = true;
    try {
      const localProducts = await getAll('products');
      const ws = XLSX.utils.json_to_sheet(localProducts);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Local Products");
      XLSX.writeFile(wb, "offline_backup.xlsx");
    } catch (e) {
      console.error('Failed to export', e);
    } finally {
      exportingBackup.value = false;
    }
  }

  function continueOffline() {
    auth.setOfflineMode(true);
    router.push('/');
  }
</script>
