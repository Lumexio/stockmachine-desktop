<template>
  <v-card>
    <v-card-title class="text-h6 pa-4">{{ i18n.t('auth.changePassword.title') }}</v-card-title>
    <v-divider />
    <v-card-text class="pa-4">
      <v-form @submit.prevent="submit">
        <v-text-field
          v-model="current"
          data-test="current-password"
          :label="i18n.t('auth.changePassword.currentPassword')"
          type="password"
          variant="outlined"
          density="comfortable"
          autocomplete="current-password"
        />
        <v-row>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="next"
              data-test="new-password"
              :label="i18n.t('auth.reset.newPassword')"
              type="password"
              variant="outlined"
              density="comfortable"
              autocomplete="new-password"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="confirm"
              data-test="confirm-password"
              :label="i18n.t('auth.reset.confirmPassword')"
              type="password"
              variant="outlined"
              density="comfortable"
              autocomplete="new-password"
            />
          </v-col>
        </v-row>
        <v-alert
          v-if="message"
          :type="message.type"
          variant="tonal"
          density="compact"
          class="mb-4"
          data-test="password-message"
        >
          {{ message.text }}
        </v-alert>
        <v-btn color="primary" variant="tonal" type="submit" :loading="saving" data-test="password-submit">
          {{ i18n.t('auth.changePassword.submit') }}
        </v-btn>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { apiFetch } from '@/api/custom-fetch';
  import { useI18nStore } from '@/store/i18n';
  import { useAuthStore } from '@/store/auth';

  const i18n = useI18nStore();
  const auth = useAuthStore();

  const current = ref('');
  const next = ref('');
  const confirm = ref('');
  const saving = ref(false);
  const message = ref<{ type: 'success' | 'error'; text: string } | null>(null);

  const fail = (key: string) => (message.value = { type: 'error', text: i18n.t(key) });

  async function submit() {
    message.value = null;
    if (!current.value) return fail('forms.validation.required');
    if (next.value.length < 8) return fail('auth.reset.tooShort');
    if (next.value !== confirm.value) return fail('auth.reset.mismatch');

    saving.value = true;
    try {
      const res: { data?: { access_token?: string; refresh_token?: string } } = await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: current.value, newPassword: next.value }),
      });
      // The server signs out every other session and hands this one a new pair.
      if (res?.data?.access_token && res.data.refresh_token) {
        auth.accessToken = res.data.access_token;
        auth.refreshToken = res.data.refresh_token;
      }
      current.value = next.value = confirm.value = '';
      message.value = { type: 'success', text: i18n.t('auth.changePassword.success') };
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('Current password')) fail('auth.changePassword.wrongCurrent');
      else if (msg.includes('PASSWORD_RESET_REQUIRED')) fail('auth.resetRequired');
      else fail('auth.reset.failed');
    } finally {
      saving.value = false;
    }
  }
</script>
