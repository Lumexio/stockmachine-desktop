<script setup>
import GenericTableCrud from '../../components/generics/generic-table-crud.js';
import StockAdjustmentModal from '../../components/generics/StockAdjustmentModal.vue';
import ReorderSuggestions from '../../components/products/ReorderSuggestions.vue';
import { ref, inject, onUnmounted } from 'vue';
import { useI18nStore } from '../../store/i18n';

const i18n = useI18nStore();
const eventBus = inject('eventBus');

let title = ref(i18n.t('tables.products.title'));
let columns = ref([
  { id: 0, key: 'name', title: i18n.t('tables.products.columns.name') },
  { id: 9, key: 'barcode', title: i18n.t('tables.products.columns.barcode') },
  { id: 1, key: 'category_name', title: i18n.t('tables.products.columns.category_name') },
  { id: 2, key: 'shelve_name', title: i18n.t('tables.products.columns.shelve_name') },
  { id: 3, key: 'rack_name', title: i18n.t('tables.products.columns.rack_name') },
  { id: 4, key: 'supplier_name', title: i18n.t('tables.products.columns.supplier_name') },
  { id: 5, key: 'cost_price', title: i18n.t('tables.products.columns.cost_price') },
  { id: 6, key: 'selling_price', title: i18n.t('tables.products.columns.selling_price') },
  { id: 7, key: 'min_stock', title: i18n.t('tables.products.columns.min_stock') },
  { id: 8, key: 'quantity', title: i18n.t('tables.products.columns.quantity') },
]);
let endpoint = ref('products');
let formFields = ref([
  { key: 'name', label: i18n.t('forms.label.products.name'), value: '', rules: [v => !!v || i18n.t('forms.validation.required')] },
  { key: 'barcode', label: i18n.t('forms.label.products.barcode'), value: '' },
  { key: 'quantity', type: 'number', label: i18n.t('forms.label.products.quantity'), value: '', rules: [v => !!v || i18n.t('forms.validation.required')] },
  { key: 'description', label: i18n.t('forms.label.products.description'), value: '' },
  { key: 'category_name', fk: 'category_id', label: i18n.t('forms.label.products.category_name'), value: '', selector: true },
  { key: 'shelve_name', fk: 'shelve_id', label: i18n.t('forms.label.products.shelve_name'), value: '', selector: true },
  { key: 'rack_name', fk: 'rack_id', label: i18n.t('forms.label.products.rack_name'), value: '', selector: true },
  { key: 'supplier_name', fk: 'supplier_id', label: i18n.t('forms.label.products.supplier_name'), value: '', selector: true },
  { key: 'cost_price', type: 'number', label: i18n.t('forms.label.products.cost_price'), value: 0 },
  { key: 'selling_price', type: 'number', label: i18n.t('forms.label.products.selling_price'), value: 0 },
  { key: 'min_stock', type: 'number', label: i18n.t('forms.label.products.min_stock'), value: 10 },
  { key: 'lead_time_days', type: 'number', label: i18n.t('forms.label.products.lead_time_days'), value: 7 },
]);
let relations = ref([
  { key: 'category_id', endpoint: 'categories' },
  { key: 'shelve_id', endpoint: 'shelves' },
  { key: 'rack_id', endpoint: 'racks' },
  { key: 'supplier_id', endpoint: 'suppliers' },
]);

// Stock adjustment extra row actions
const extraRowActions = ref([
  { label: i18n.t('actions.entry'), icon: 'mdi-plus-circle', color: 'success', event: 'stock:entry' },
  { label: i18n.t('actions.withdrawal'), icon: 'mdi-minus-circle', color: 'warning', event: 'stock:withdrawal' },
]);

// Stock adjustment modal state
const showReorder = ref(false);
const adjustModal = ref(false);
const adjustProduct = ref(null);
const adjustOperation = ref('entry');

eventBus.on('stock:entry', (product) => {
  adjustProduct.value = product;
  adjustOperation.value = 'entry';
  adjustModal.value = true;
});

eventBus.on('stock:withdrawal', (product) => {
  adjustProduct.value = product;
  adjustOperation.value = 'withdrawal';
  adjustModal.value = true;
});

// The table reports handheld scans; offer an entry or withdrawal for the product, or to create it.
const scan = ref(null);
const scanOpen = ref(false);
const onScanned = (result) => {
  if (adjustModal.value) return; // finish the open adjustment first
  scan.value = result;
  scanOpen.value = true;
};
eventBus.on('barcode:scanned', onScanned);
onUnmounted(() => eventBus.off('barcode:scanned', onScanned));

function adjustScanned(operation) {
  scanOpen.value = false;
  eventBus.emit(`stock:${operation}`, scan.value.product);
}

function createScanned() {
  scanOpen.value = false;
  eventBus.emit('crud:create', { barcode: scan.value.code });
}
</script>
<template>
  <div class="d-flex justify-end px-6 pt-4">
    <v-btn variant="tonal" prepend-icon="mdi-chart-timeline-variant" data-test="open-reorder" @click="showReorder = true">
      {{ i18n.t('reorder.title') }}
    </v-btn>
  </div>
  <reorder-suggestions v-if="showReorder" v-model="showReorder" @applied="eventBus.emit('refreshData')" />
  <generic-table-crud
    :title="title"
    :columns="columns"
    :endpoint="endpoint"
    :formFields="formFields"
    :relations="relations"
    :extraRowActions="extraRowActions"
  />
  <stock-adjustment-modal
    v-model="adjustModal"
    :product="adjustProduct"
    :operation="adjustOperation"
    @done="eventBus.emit('refreshData')"
  />
  <v-dialog v-model="scanOpen" max-width="420">
    <v-card v-if="scan" data-test="scan-result">
      <v-card-title class="text-h6 pa-4">
        {{ scan.product ? scan.product.name : i18n.t('scanner.notFound', { code: scan.code }) }}
      </v-card-title>
      <v-card-text class="pa-4 pt-0">
        {{ scan.product ? i18n.t('scanner.inStock', { count: scan.product.quantity, code: scan.code }) : i18n.t('scanner.createHint') }}
      </v-card-text>
      <v-card-actions class="pa-4 pt-0">
        <v-btn variant="text" @click="scanOpen = false">{{ i18n.t('actions.cancel') }}</v-btn>
        <v-spacer />
        <template v-if="scan.product">
          <v-btn color="warning" variant="tonal" data-test="scan-withdrawal" @click="adjustScanned('withdrawal')">
            {{ i18n.t('actions.withdrawal') }}
          </v-btn>
          <v-btn color="success" variant="flat" autofocus data-test="scan-entry" @click="adjustScanned('entry')">
            {{ i18n.t('actions.entry') }}
          </v-btn>
        </template>
        <v-btn v-else color="primary" variant="flat" autofocus data-test="scan-create" @click="createScanned">
          {{ i18n.t('scanner.create') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
