<template>
  <v-alert
    v-if="daysLeft !== null"
    data-test="trial-banner"
    :type="daysLeft <= 3 ? 'warning' : 'info'"
    variant="tonal"
    class="ma-4"
  >
    <div class="d-flex flex-wrap align-center ga-3">
      <div class="flex-grow-1">
        <div class="font-weight-bold">
          {{ daysLeft <= 1 ? i18n.t('trial.lastDay') : i18n.t('trial.daysLeft', { days: daysLeft }) }}
        </div>
        <p class="text-body-2 mb-0">{{ i18n.t('trial.body') }}</p>
      </div>
      <v-btn color="primary" to="/profile" data-test="trial-choose">{{ i18n.t('trial.choose') }}</v-btn>
    </div>
  </v-alert>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useAuthStore } from '../../store/auth';
  import { useI18nStore } from '../../store/i18n';

  const auth = useAuthStore();
  const i18n = useI18nStore();

  // Shown to owners and admins (they can choose a plan) while the organisation is on its Pro trial.
  const daysLeft = computed(() => {
    const ends = auth.user?.organization?.trial_ends_at;
    if (!ends || !['owner', 'admin'].includes(auth.user?.role ?? '')) return null;
    const ms = Date.parse(ends) - Date.now();
    return ms > 0 ? Math.max(1, Math.ceil(ms / 86_400_000)) : null;
  });
</script>
