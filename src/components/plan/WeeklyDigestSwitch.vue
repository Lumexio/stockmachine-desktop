<template>
  <div data-test="weekly-digest">
    <v-switch
      v-model="enabled"
      :loading="saving"
      :disabled="saving"
      color="primary"
      inset
      hide-details
      :label="i18n.t('digest.label')"
      @update:model-value="save"
    />
    <div class="text-body-2 text-medium-emphasis">{{ i18n.t('digest.hint') }}</div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { apiFetch } from '@/api/custom-fetch';
  import { useAuthStore } from '@/store/auth';
  import { useI18nStore } from '@/store/i18n';

  const i18n = useI18nStore();
  const auth = useAuthStore();
  const enabled = ref(auth.user?.weekly_digest !== false); // older servers omit it: it is on by default
  const saving = ref(false);

  async function save(value: boolean | null) {
    saving.value = true;
    try {
      await apiFetch('/auth/profile', { method: 'POST', body: JSON.stringify({ weekly_digest: !!value }) });
      await auth.fetchUser();
    } catch {
      enabled.value = !value; // keep showing what the server has
    } finally {
      saving.value = false;
    }
  }
</script>
