<template>
  <v-card>
    <v-card-title class="text-h6 pa-4">{{ i18n.t('auth.reset.title') }}</v-card-title>
    <v-card-text class="pa-4 pt-0">
      <p class="text-body-2 mb-4">
        {{ step === 'request' ? i18n.t('auth.reset.intro') : i18n.t('auth.reset.codeSent') }}
      </p>

      <v-form v-if="step === 'request'" @submit.prevent="requestCode">
        <v-text-field
          v-model="email"
          data-test="reset-email"
          :label="i18n.t('auth.email')"
          type="email"
          variant="outlined"
          density="comfortable"
          autofocus
        />
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4">
          {{ error }}
        </v-alert>
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" @click="emit('close')">{{ i18n.t('actions.cancel') }}</v-btn>
          <v-btn data-test="reset-send" color="primary" type="submit" :loading="loading">
            {{ i18n.t('auth.reset.sendCode') }}
          </v-btn>
        </div>
      </v-form>

      <v-form v-else @submit.prevent="resetPassword">
        <v-text-field
          v-model="code"
          data-test="reset-code"
          :label="i18n.t('auth.reset.code')"
          variant="outlined"
          density="comfortable"
          autocomplete="one-time-code"
          autofocus
        />
        <v-text-field
          v-model="password"
          data-test="reset-password"
          :label="i18n.t('auth.reset.newPassword')"
          type="password"
          variant="outlined"
          density="comfortable"
          autocomplete="new-password"
        />
        <v-text-field
          v-model="confirm"
          data-test="reset-confirm"
          :label="i18n.t('auth.reset.confirmPassword')"
          type="password"
          variant="outlined"
          density="comfortable"
          autocomplete="new-password"
        />
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4">
          {{ error }}
        </v-alert>
        <div class="d-flex justify-space-between ga-2">
          <v-btn variant="text" size="small" @click="backToRequest">{{ i18n.t('auth.reset.resend') }}</v-btn>
          <v-btn data-test="reset-submit" color="primary" type="submit" :loading="loading">
            {{ i18n.t('auth.reset.submit') }}
          </v-btn>
        </div>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { useI18nStore } from '@/store/i18n';
  import { useSettingsStore } from '@/store/settings';

  const props = defineProps<{ initialEmail?: string }>();
  const emit = defineEmits<{ close: []; done: [email: string] }>();

  const i18n = useI18nStore();
  const settings = useSettingsStore();

  const step = ref<'request' | 'reset'>('request');
  const email = ref(props.initialEmail ?? '');
  const code = ref('');
  const password = ref('');
  const confirm = ref('');
  const loading = ref(false);
  const error = ref('');

  // Public endpoints: no token, so plain fetch like the store's login.
  async function post(path: string, body: object): Promise<Response> {
    return fetch(`${settings.backendUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  async function requestCode() {
    error.value = '';
    if (!email.value.trim()) {
      error.value = i18n.t('forms.validation.required');
      return;
    }
    loading.value = true;
    try {
      const res = await post('/auth/forgot-password', { email: email.value.trim() });
      if (!res.ok) throw new Error();
      step.value = 'reset';
    } catch {
      error.value = i18n.t('auth.reset.failed');
    } finally {
      loading.value = false;
    }
  }

  async function resetPassword() {
    error.value = '';
    if (!code.value.trim()) {
      error.value = i18n.t('forms.validation.required');
      return;
    }
    if (password.value.length < 8) {
      error.value = i18n.t('auth.reset.tooShort');
      return;
    }
    if (password.value !== confirm.value) {
      error.value = i18n.t('auth.reset.mismatch');
      return;
    }
    loading.value = true;
    try {
      const res = await post('/auth/reset-password', {
        email: email.value.trim(),
        code: code.value.trim().toUpperCase(),
        password: password.value,
      });
      if (res.status === 400) {
        error.value = i18n.t('auth.reset.invalidCode');
        return;
      }
      if (!res.ok) throw new Error();
      emit('done', email.value.trim());
    } catch {
      error.value = i18n.t('auth.reset.failed');
    } finally {
      loading.value = false;
    }
  }

  function backToRequest() {
    step.value = 'request';
    code.value = '';
    error.value = '';
  }
</script>
