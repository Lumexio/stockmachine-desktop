<template>
  <v-card v-if="status" class="mb-6" data-test="plan-usage">
    <v-card-title class="pa-4 text-h6 d-flex align-center">
      {{ i18n.t('usage.title', { plan: status.plan_name }) }}
    </v-card-title>
    <v-divider />
    <v-card-text class="pa-4">
      <v-row dense>
        <v-col v-for="meter in meters" :key="meter.key" cols="12" md="4">
          <div class="d-flex justify-space-between text-body-2 mb-1">
            <span>{{ i18n.t(`usage.${meter.key}`) }}</span>
            <span class="sm-number" :data-test="`usage-${meter.key}`">{{ meter.used.toLocaleString() }} / {{ meter.limit.toLocaleString() }}</span>
          </div>
          <v-progress-linear :model-value="meter.percent" :color="meter.color" height="8" rounded :aria-label="i18n.t(`usage.${meter.key}`)" />
        </v-col>
      </v-row>
      <!-- At 80% of any limit, say so before the limit stops the next addition. -->
      <v-alert v-if="nearLimit" :type="atLimit ? 'error' : 'warning'" variant="tonal" class="mt-4" data-test="usage-nudge">
        <div class="d-flex flex-wrap align-center ga-3">
          <span class="flex-grow-1">{{ atLimit ? i18n.t('usage.atLimit') : i18n.t('usage.nearLimit') }}</span>
          <v-btn v-if="canUpgrade" color="primary" to="/profile" data-test="usage-upgrade">{{ i18n.t('usage.seePlans') }}</v-btn>
        </div>
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { apiFetch } from '../../api/custom-fetch';
  import { useAuthStore } from '../../store/auth';
  import { useI18nStore } from '../../store/i18n';

  type Status = {
    plan_id: 'free' | 'pro' | 'max';
    plan_name: string;
    limits: { maxProducts: number; maxLocations: number };
    usage: { products: number; locations: number; accounts: number };
    seats: number;
  };

  const i18n = useI18nStore();
  const auth = useAuthStore();
  const status = ref<Status | null>(null);

  const meters = computed(() => {
    if (!status.value) return [];
    const { usage, limits, seats } = status.value;
    return [
      { key: 'products', used: usage.products, limit: limits.maxProducts },
      { key: 'locations', used: usage.locations, limit: limits.maxLocations },
      { key: 'accounts', used: usage.accounts, limit: seats },
    ].map((meter) => {
      const percent = meter.limit ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
      return { ...meter, percent, color: percent >= 100 ? 'error' : percent >= 80 ? 'warning' : 'primary' };
    });
  });
  const nearLimit = computed(() => meters.value.some((meter) => meter.percent >= 80));
  const atLimit = computed(() => meters.value.some((meter) => meter.percent >= 100));
  // Only owners and admins can change the plan, and Max has nothing above it.
  const canUpgrade = computed(() => status.value?.plan_id !== 'max' && ['owner', 'admin'].includes(auth.user?.role ?? ''));

  onMounted(async () => {
    try {
      status.value = (await apiFetch<{ data: Status }>('/billing/subscription')).data;
    } catch {
      status.value = null; // the dashboard still works without the meters
    }
  });
</script>
