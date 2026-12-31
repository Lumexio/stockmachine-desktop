<template>
  <v-card v-if="checklist?.show && canSetUp" class="mb-6" data-test="setup-checklist">
    <v-card-title class="pa-4 text-h6 d-flex align-center flex-wrap ga-2">
      <span class="flex-grow-1">{{ i18n.t('setupChecklist.title') }}</span>
      <span class="text-body-2 text-medium-emphasis" data-test="setup-progress">
        {{ i18n.t('setupChecklist.progress', { done: progress.done, total: progress.total }) }}
      </span>
    </v-card-title>
    <v-progress-linear :model-value="(progress.done / progress.total) * 100" color="primary" height="4" :aria-label="i18n.t('setupChecklist.title')" />
    <v-list lines="two" class="py-0">
      <v-list-item v-for="step in checklist.steps" :key="step.key" :data-test="`setup-${step.key}`">
        <template #prepend>
          <v-icon :color="step.done ? 'success' : undefined" :icon="step.done ? 'mdi-check-circle' : 'mdi-circle-outline'" />
        </template>
        <v-list-item-title :class="{ 'text-medium-emphasis': step.done }">
          {{ i18n.t(`setupChecklist.${step.key}`) }}
          <v-chip v-if="step.locked" size="x-small" color="primary" variant="tonal" class="ml-2">{{ i18n.t('setupChecklist.pro') }}</v-chip>
        </v-list-item-title>
        <v-list-item-subtitle>{{ i18n.t(`setupChecklist.${step.key}Hint`) }}</v-list-item-subtitle>
        <template v-if="!step.done" #append>
          <v-btn variant="text" color="primary" :to="step.locked ? '/profile' : ROUTES[step.key] ?? undefined"
            @click="!step.locked && !ROUTES[step.key] && openWebSettings()" :data-test="`setup-${step.key}-go`">
            {{ step.locked ? i18n.t('usage.seePlans') : i18n.t('setupChecklist.open') }}
          </v-btn>
        </template>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script setup lang="ts">
  import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue';
  import { apiFetch } from '../../api/custom-fetch';
  import { useAuthStore } from '../../store/auth';
  import { useI18nStore } from '../../store/i18n';
  import { useConnectivity } from '../../composables/use-connectivity';

  type Step = { key: 'product' | 'stockEntry' | 'labels' | 'teammate' | 'mercadolibre'; done: boolean; locked: boolean };

  // Where each step is done in the app; invitations live on the profile. Mercado Libre is connected on the web.
  const ROUTES: Record<Step['key'], string | null> = {
    product: '/products',
    stockEntry: '/products',
    labels: '/products',
    teammate: '/profile',
    mercadolibre: null,
  };
  const openWebSettings = () => (window as any).api?.send('toMain', { type: 'openExternal', url: 'https://app.stockmachine.online/settings' });

  const i18n = useI18nStore();
  const auth = useAuthStore();
  const checklist = ref<{ show: boolean; steps: Step[] } | null>(null);

  // Setting up the organisation is the owner's and admins' job; members would see steps they cannot do.
  const canSetUp = computed(() => ['owner', 'admin'].includes(auth.user?.role ?? ''));
  const progress = computed(() => {
    const open = checklist.value?.steps.filter((step) => !step.locked) ?? [];
    return { done: open.filter((step) => step.done).length, total: open.length || 1 };
  });

  const { isOnline } = useConnectivity();
  const eventBus = inject<{ on: (e: string, f: () => void) => void; off: (e: string, f: () => void) => void } | null>('eventBus', null);

  // Same guard as the dashboard: a request without a session would trigger a refresh and log offline users out.
  let latest = 0; // only the newest request may update the card, whichever finishes last
  async function load() {
    if (!canSetUp.value || !isOnline.value || !auth.isAuthenticated) return;
    const request = ++latest;
    try {
      const data = (await apiFetch<{ data: { show: boolean; steps: Step[] } }>('/dashboard/onboarding')).data;
      if (request === latest) checklist.value = data;
    } catch {
      if (request === latest) checklist.value = null; // the dashboard works without it
    }
  }

  watch(isOnline, (online) => { if (online) load(); });
  // Coming back from the browser (Mercado Libre is connected on the web) should show the new progress.
  onMounted(() => { load(); eventBus?.on('refreshData', load); window.addEventListener('focus', load); });
  onUnmounted(() => { eventBus?.off('refreshData', load); window.removeEventListener('focus', load); });
</script>
