<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="500" persistent>
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center bg-primary text-white">
        <span>{{ i18n.t('importExport.exportTitle') }}</span>
        <v-btn icon="mdi-close" variant="text" @click="$emit('update:modelValue', false)" :aria-label="i18n.t('actions.close')"></v-btn>
      </v-card-title>
      
      <v-card-text class="pa-4">
        <p class="mb-4">{{ i18n.t('importExport.exportIntro') }}</p>
        <v-alert v-if="currentPlan === 'free'" type="info" variant="tonal" class="mb-4">
          {{ i18n.t('importExport.freePlanExport') }}
        </v-alert>
        <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
        
        <v-radio-group v-model="format">
          <v-radio :label="i18n.t('importExport.excelFormat')" value="excel"></v-radio>
          <v-radio :label="i18n.t('importExport.csvFormat')" value="csv" :disabled="currentPlan === 'free'" data-test="export-csv"></v-radio>
          <v-radio :label="i18n.t('importExport.jsonFormat')" value="json" :disabled="currentPlan === 'free'"></v-radio>
        </v-radio-group>
      </v-card-text>
      
      <v-card-actions class="pa-4 pt-0">
        <v-spacer></v-spacer>
        <v-btn variant="text" @click="$emit('update:modelValue', false)">{{ i18n.t('actions.cancel') }}</v-btn>
        <v-btn color="primary" variant="elevated" @click="confirmExport" :loading="exporting">{{ i18n.t('importExport.exportBtn') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import * as XLSX from 'xlsx';
import { useAuthStore } from '@/store/auth';
import { useI18nStore } from '@/store/i18n';
import { apiFetch } from '@/api/custom-fetch';
import { downloadSnapshotFile } from '@/utils/snapshot-file';
import { IMPORT_FIELDS, toExportRows } from './import-rows';

const EXPORTED = ['products', 'categories', 'shelves', 'racks', 'suppliers'];

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits(['update:modelValue']);

const auth = useAuthStore();
const i18n = useI18nStore();
const currentPlan = computed(() => auth.user?.organization?.plan_id || 'free');

const format = ref('excel');
const error = ref('');
const exporting = ref(false);

function downloadText(text: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function confirmExport() {
  exporting.value = true;
  error.value = '';
  try {
    if (format.value === 'json') {
      await downloadSnapshotFile('CometPocketMachinery_AllData.json');
    } else {
      // The app's own lists in the import's columns, Products first: the file imports back as is.
      // (The backup format behind the JSON option leaves out stock, costs, barcodes and suppliers.)
      const lists = (await Promise.all(EXPORTED.map((type) => apiFetch(`/${type}`)))) as { data: Record<string, unknown>[] }[];
      const names = Object.fromEntries(EXPORTED.map((type, i) => [type, new Map(lists[i].data.map((row) => [row.id, String(row.name)]))]));
      const title = (key: string) => i18n.t(`importExport.fields.${key}`);
      const sheetFor = (i: number) => {
        const fields = IMPORT_FIELDS[EXPORTED[i]];
        return XLSX.utils.json_to_sheet(toExportRows(lists[i].data, fields, names, title), { header: fields.map((f) => title(f.key)) });
      };
      if (format.value === 'csv') {
        // CSV holds one table: the products, in the import's columns. The BOM keeps accents in Excel.
        downloadText('\ufeff' + XLSX.utils.sheet_to_csv(sheetFor(0)), 'CometPocketMachinery_Products.csv', 'text/csv');
      } else {
        const wb = XLSX.utils.book_new();
        EXPORTED.forEach((type, i) => XLSX.utils.book_append_sheet(wb, sheetFor(i), i18n.t(`navigation.${type}`).slice(0, 31)));
        XLSX.writeFile(wb, 'CometPocketMachinery_AllData.xlsx');
      }
    }
    emit('update:modelValue', false);
  } catch (err: any) {
    error.value = err.message || i18n.t('importExport.exportFailed');
  } finally {
    exporting.value = false;
  }
}
</script>

