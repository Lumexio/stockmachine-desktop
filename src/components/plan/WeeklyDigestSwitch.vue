<template>
  <div data-test="weekly-digest">
    <v-switch
      :model-value="pending ?? enabled"
      :loading="pending !== null"
      :disabled="pending !== null"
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
  import { computed, ref } from 'vue';
  import { apiFetch } from '@/api/custom-fetch';
  import { useAuthStore } from '@/store/auth';
  import { useI18nStore } from '@/store/i18n';

  const i18n = useI18nStore();
  const auth = useAuthStore();
  // Shows the saved preference (older servers omit it: on), or the value being saved until the server answers.
  const enabled = computed(() => auth.user?.weekly_digest !== false);
  const pending = ref<boolean | null>(null);

  async function save(value: boolean | null) {
    pending.value = !!value;
    const userId = auth.user?.id; // a sign-out and sign-in meanwhile must not get this person's choice
    try {
      await apiFetch('/auth/profile', { method: 'POST', body: JSON.stringify({ weekly_digest: !!value }) });
      if (auth.user && auth.user.id === userId) auth.user.weekly_digest = !!value;
    } catch {
      // nothing saved: the switch goes back to the stored value
    } finally {
      pending.value = null;
    }
  }
</script>
