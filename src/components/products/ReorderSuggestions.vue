<template>
  <v-dialog :model-value="modelValue" max-width="860" scrollable @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="pa-4 text-h6 d-flex align-center">
        {{ i18n.t('reorder.title') }}
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" :aria-label="i18n.t('actions.close')" @click="emit('update:modelValue', false)" />
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4">
        <p class="mb-4 text-medium-emphasis">{{ i18n.t('reorder.body') }}</p>
        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
        <v-data-table :headers="headers" :items="suggestions" :loading="loading" density="compact" :no-data-text="i18n.t('reorder.empty')">
          <template #[`item.apply`]="{ item }">
            <v-btn size="small" variant="tonal" color="primary" :loading="busy === item.id" :data-test="`apply-${item.id}`" @click="apply(item)">
              {{ i18n.t('reorder.apply') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useGenericFetchQueries } from '../../api/generic-fetch-queries';
import { useI18nStore } from '../../store/i18n';

const props = defineProps({ modelValue: Boolean });
const emit = defineEmits(['update:modelValue', 'applied']);

const i18n = useI18nStore();
// Suggestions come with the products the server last synced; offline-only data has none, so the list stays empty.
const { fetchQuery, updateMutation } = useGenericFetchQueries('products');
const products = ref([]);
const loading = ref(false);
const busy = ref(null);
const error = ref('');

const suggestions = computed(() =>
  products.value.filter((p) => p.suggested_min_stock != null && p.suggested_min_stock !== p.min_stock));

const headers = computed(() => [
  { key: 'name', title: i18n.t('tables.products.columns.name') },
  { key: 'avg_daily_use', title: i18n.t('reorder.dailyUse'), align: 'end' },
  { key: 'lead_time_days', title: i18n.t('reorder.leadTime'), align: 'end' },
  { key: 'min_stock', title: i18n.t('reorder.current'), align: 'end' },
  { key: 'suggested_min_stock', title: i18n.t('reorder.suggested'), align: 'end' },
  { key: 'apply', title: '', sortable: false, align: 'end' },
]);

async function load() {
  loading.value = true;
  error.value = '';
  try {
    products.value = await fetchQuery();
  } catch (e) {
    error.value = e?.message || i18n.t('reorder.loadFailed');
  } finally {
    loading.value = false;
  }
}

async function apply(product) {
  busy.value = product.id;
  error.value = '';
  try {
    // The offline layer saves whole rows; the sync sends only the fields the API accepts.
    await updateMutation({ ...product, min_stock: product.suggested_min_stock });
    product.min_stock = product.suggested_min_stock;
    emit('applied');
  } catch (e) {
    error.value = e?.message || i18n.t('messages.error.update');
  } finally {
    busy.value = null;
  }
}

watch(() => props.modelValue, (open) => { if (open) load(); }, { immediate: true });
</script>
