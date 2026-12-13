<template>
  <v-alert
    v-if="auth.user?.email_verified === false"
    data-test="verify-banner"
    type="warning"
    variant="tonal"
    class="ma-4"
  >
    <div class="font-weight-bold">{{ i18n.t('auth.verify.title') }}</div>
    <p class="text-body-2 mb-3">{{ i18n.t('auth.verify.body') }} {{ auth.user.email }}</p>
    <v-form class="d-flex flex-wrap align-center ga-2" @submit.prevent="verify">
      <v-text-field
        v-model="code"
        data-test="verify-code"
        :label="i18n.t('auth.verify.code')"
        variant="outlined"
        density="compact"
        autocomplete="one-time-code"
        hide-details
        class="verify-code"
      />
      <v-btn data-test="verify-submit" color="primary" type="submit" :loading="loading">
        {{ i18n.t('auth.verify.submit') }}
      </v-btn>
      <v-btn data-test="verify-resend" variant="text" size="small" :disabled="loading" @click="resend">
        {{ i18n.t('auth.verify.resend') }}
      </v-btn>
    </v-form>
    <p v-if="error" data-test="verify-error" class="text-error text-body-2 mt-2">{{ error }}</p>
    <p v-else-if="info" data-test="verify-info" class="text-body-2 mt-2">{{ info }}</p>
  </v-alert>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { apiFetch } from '../../api/custom-fetch';
  import { useAuthStore } from '../../store/auth';
  import { useI18nStore } from '../../store/i18n';

  const auth = useAuthStore();
  const i18n = useI18nStore();

  const code = ref('');
  const loading = ref(false);
  const error = ref('');
  const info = ref('');

  async function verify() {
    error.value = '';
    info.value = '';
    if (!code.value.trim()) {
      error.value = i18n.t('forms.validation.required');
      return;
    }
    loading.value = true;
    try {
      await apiFetch('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ code: code.value.trim() }),
      });
      if (auth.user) auth.user.email_verified = true;
    } catch {
      error.value = i18n.t('auth.verify.invalidCode');
    } finally {
      loading.value = false;
    }
  }

  async function resend() {
    error.value = '';
    info.value = '';
    try {
      await apiFetch('/auth/resend-verification', { method: 'POST' });
      info.value = i18n.t('auth.verify.sent');
    } catch {
      // Also covers the server's one-code-a-minute limit.
      error.value = i18n.t('auth.verify.resendFailed');
    }
  }
</script>

<style scoped>
  .verify-code {
    max-width: 14rem;
  }
</style>
