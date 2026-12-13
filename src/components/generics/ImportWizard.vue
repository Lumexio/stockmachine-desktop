<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="800" persistent>
    <v-card>
      <v-card-title class="pa-4 bg-primary text-white d-flex justify-space-between align-center">
        <span>{{ i18n.t('importExport.importTitle') }}</span>
        <v-btn icon="mdi-close" variant="text" @click="close" color="white" density="comfortable" :aria-label="i18n.t('actions.close')"></v-btn>
      </v-card-title>

      <v-card-text class="pa-4">
        <v-stepper v-model="step" class="elevation-0">
          <v-stepper-header class="elevation-0">
            <v-stepper-item value="1" :title="i18n.t('importExport.stepEntity')"></v-stepper-item>
            <v-divider></v-divider>
            <v-stepper-item value="2" :title="i18n.t('importExport.stepFile')"></v-stepper-item>
            <v-divider></v-divider>
            <v-stepper-item value="3" :title="i18n.t('importExport.stepMap')"></v-stepper-item>
            <v-divider></v-divider>
            <v-stepper-item value="4" :title="i18n.t('actions.confirm')"></v-stepper-item>
          </v-stepper-header>

          <v-stepper-window>
            <v-stepper-window-item value="1">
              <p class="mb-4">{{ i18n.t('importExport.chooseEntity') }}</p>
              <v-select
                v-model="selectedEntity"
                :items="entities"
                item-title="label"
                item-value="value"
                variant="outlined"
                :label="i18n.t('importExport.targetEntity')"
                @update:modelValue="onEntitySelected"
              ></v-select>
              <v-alert v-if="selectedEntity === 'snapshot'" type="info" variant="tonal" class="mt-4">
                {{ i18n.t('importExport.snapshotHint') }}
              </v-alert>
            </v-stepper-window-item>

            <v-stepper-window-item value="2">
              <v-file-input
                v-model="file"
                data-test="import-file"
                :accept="selectedEntity === 'snapshot' ? '.json' : (canImportAll ? '.xlsx, .xls, .csv, .json' : '.xlsx, .xls')"
                :label="i18n.t('importExport.selectFile')"
                variant="outlined"
                prepend-icon="mdi-file-excel"
                @update:modelValue="handleFileUpload"
              ></v-file-input>
              <v-alert v-if="!canImportAll && selectedEntity !== 'snapshot'" type="info" class="mt-4" variant="tonal">
                {{ i18n.t('importExport.freePlanImport') }}
              </v-alert>
              <div v-if="selectedEntity && selectedEntity !== 'snapshot'" class="mt-4 d-flex flex-wrap align-center ga-2">
                <span class="text-body-2">{{ i18n.t('importExport.templateHint') }}</span>
                <v-btn variant="tonal" size="small" prepend-icon="mdi-download" data-test="import-template" @click="downloadTemplate">
                  {{ i18n.t('importExport.downloadTemplate') }}
                </v-btn>
              </div>
            </v-stepper-window-item>

            <v-stepper-window-item value="3">
              <p v-if="selectedEntity !== 'snapshot' && !nameMapped" class="mb-4 text-warning" data-test="import-map-name">{{ i18n.t('importExport.mapName') }}</p>
              <v-alert v-if="selectedEntity === 'snapshot'" type="info" class="mb-4">
                {{ i18n.t('importExport.snapshotUploaded') }}
              </v-alert>
              <template v-else>
                <p class="mb-4">{{ i18n.t('importExport.mapHint') }}</p>
                <v-table>
                  <thead>
                    <tr>
                      <th>{{ i18n.t('importExport.fileColumn') }}</th>
                      <th>{{ i18n.t('importExport.dbField') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="col in fileColumns" :key="col">
                      <td class="font-weight-bold">{{ col }}</td>
                      <td>
                        <v-select
                          v-model="mapping[col]"
                          :items="availableFields"
                          item-title="title"
                          item-value="key"
                          variant="outlined"
                          density="compact"
                          hide-details
                          clearable
                          :aria-label="col"
                          :placeholder="i18n.t('importExport.ignoreColumn')"
                        ></v-select>
                      </td>
                    </tr>
                  </tbody>
                </v-table>
              </template>
            </v-stepper-window-item>

            <v-stepper-window-item value="4">
              <v-alert v-if="result" type="success" variant="tonal" class="mb-4" data-test="import-result">{{ result }}</v-alert>
              <template v-else>
                <v-alert v-if="!locationName" type="warning" variant="tonal" class="mb-4" data-test="import-no-location">
                  {{ i18n.t('importExport.chooseLocation') }}
                </v-alert>
                <p v-else class="mb-4" data-test="import-location">{{ i18n.t('importExport.location', { location: locationName }) }}</p>
                <v-alert v-if="selectedEntity === 'snapshot' && !error && !loading" type="success" variant="tonal">
                  {{ i18n.t('importExport.snapshotValid') }}
                </v-alert>
                <template v-if="selectedEntity !== 'snapshot'">
                  <v-alert v-if="checked.keep.length" type="success" variant="tonal" data-test="import-ready">
                    {{ i18n.t('importExport.ready', { count: checked.keep.length, entity: selectedEntityLabel }) }}
                  </v-alert>
                  <v-alert v-else type="warning" variant="tonal" data-test="import-nothing">
                    {{ i18n.t('importExport.nothingToImport') }}
                  </v-alert>
                  <div v-if="checked.keep.length" class="mt-4">
                    <strong>{{ i18n.t('importExport.preview') }}</strong>
                    <v-table density="compact" class="mt-2">
                      <thead>
                        <tr><th v-for="field in mappedFields" :key="field.key">{{ field.title }}</th></tr>
                      </thead>
                      <tbody>
                        <tr v-for="(row, i) in checked.keep.slice(0, 5)" :key="i">
                          <td v-for="field in mappedFields" :key="field.key">{{ previewValue(row, field) }}</td>
                        </tr>
                      </tbody>
                    </v-table>
                  </div>
                </template>
              </template>
              <div v-if="selectedEntity !== 'snapshot' && checked.skipped.length" class="mt-4" data-test="import-skipped">
                <div class="d-flex flex-wrap align-center ga-2">
                  <strong>{{ i18n.t(result ? 'importExport.wasSkipped' : 'importExport.willSkip', { count: checked.skipped.length }) }}</strong>
                  <v-btn variant="tonal" size="small" prepend-icon="mdi-download" data-test="import-skipped-download" @click="downloadSkipped">
                    {{ i18n.t('importExport.downloadSkipped') }}
                  </v-btn>
                </div>
                <ul class="mt-1">
                  <li v-for="item in checked.skipped.slice(0, 50)" :key="item.row">{{ skippedText(item) }}</li>
                </ul>
                <p v-if="checked.skipped.length > 50">{{ i18n.t('importExport.moreSkipped', { count: checked.skipped.length - 50 }) }}</p>
              </div>
            </v-stepper-window-item>
          </v-stepper-window>
        </v-stepper>
        <v-alert v-if="error" type="error" class="mt-4" data-test="import-error">{{ error }}</v-alert>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer></v-spacer>
        <v-btn v-if="result" color="primary" variant="elevated" data-test="import-close" @click="close">{{ i18n.t('actions.close') }}</v-btn>
        <v-btn v-if="Number(step) > 1 && !result" variant="text" @click="step = String(Number(step) - 1)">{{ i18n.t('importExport.back') }}</v-btn>
        <v-btn v-if="Number(step) < 4" data-test="import-next" color="primary" variant="elevated" @click="nextStep" :disabled="!canGoNext">{{ i18n.t('importExport.next') }}</v-btn>
        <v-btn v-if="step === '4' && !result" color="success" variant="elevated" @click="executeImport" :loading="loading" :disabled="!!error || !locationName || (selectedEntity !== 'snapshot' && !checked.keep.length)">{{ i18n.t('importExport.importBtn') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import * as XLSX from 'xlsx';
import { useAuthStore } from '@/store/auth';
import { useI18nStore } from '@/store/i18n';
import { apiFetch } from '@/api/custom-fetch';
import { type ImportField, type Skipped, checkRows, decodeText, nameKey, parseNumber, relationNames, toImportBodies } from './import-rows';

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits(['update:modelValue', 'confirm']);

const auth = useAuthStore();
const i18n = useI18nStore();
const currentPlan = computed(() => auth.user?.organization?.plan_id || 'free');
const canImportAll = computed(() => currentPlan.value === 'pro' || currentPlan.value === 'max');

const step = ref('1');
const file = ref<File | null>(null);
const rawData = ref<any[]>([]);
const fileColumns = ref<string[]>([]);
const mapping = ref<Record<string, string>>({});
const loading = ref(false);
const error = ref('');

const selectedEntity = ref('');
const snapshotPayload = ref<any>(null);
const result = ref('');
const checked = ref<{ keep: Record<string, unknown>[]; skipped: Skipped[] }>({ keep: [], skipped: [] });

const entities = computed(() => [
  ...['products', 'categories', 'shelves', 'racks', 'suppliers'].map((value) => ({ value, label: i18n.t(`navigation.${value}`) })),
  { value: 'snapshot', label: i18n.t('importExport.snapshotEntity') },
]);

const selectedEntityLabel = computed(() => entities.value.find(e => e.value === selectedEntity.value)?.label || '');

// label is the English column name a file may already use; the shown title is translated.
// max / number / email mirror the backend DTOs, so bad rows are skipped instead of failing the import.
const relation = (key: string, label: string, fk: string, endpoint: string): ImportField => ({ key, label, fk, endpoint, max: 120 });
const name = (max?: number): ImportField => ({ key: 'name', label: 'Name', max });
const description: ImportField = { key: 'description', label: 'Description', max: 500 };
const formFieldsMap: Record<string, ImportField[]> = {
  products: [
    name(160),
    { key: 'quantity', label: 'Quantity', number: true },
    description,
    relation('category_name', 'Category Name', 'category_id', 'categories'),
    relation('shelve_name', 'Shelf Name', 'shelve_id', 'shelves'),
    relation('rack_name', 'Rack Name', 'rack_id', 'racks'),
    { key: 'supplier_name', label: 'Supplier Name', fk: 'supplier_id', endpoint: 'suppliers' },
    { key: 'barcode', label: 'Barcode', max: 128 },
    { key: 'cost_price', label: 'Cost Price', number: true },
    { key: 'selling_price', label: 'Selling Price', number: true },
    { key: 'min_stock', label: 'Min Stock', number: true },
  ],
  categories: [name(120), description],
  shelves: [name(120), description],
  racks: [name(120), description, relation('shelve_name', 'Shelf Name', 'shelve_id', 'shelves')],
  suppliers: [
    name(),
    { key: 'contact_name', label: 'Contact Name' },
    { key: 'email', label: 'Email', email: true },
    { key: 'phone', label: 'Phone' },
    { key: 'address', label: 'Address' },
  ],
};

const availableFields = computed(() => {
  if (!selectedEntity.value || selectedEntity.value === 'snapshot') return [];
  return (formFieldsMap[selectedEntity.value] || []).map((f) => ({ ...f, title: i18n.t(`importExport.fields.${f.key}`) }));
});

const canGoNext = computed(() => {
  if (step.value === '1') return !!selectedEntity.value;
  if (step.value === '2') {
    if (!file.value || error.value) return false;
    return selectedEntity.value === 'snapshot' ? !!snapshotPayload.value : rawData.value.length > 0;
  }
  if (step.value === '3') return selectedEntity.value === 'snapshot' || nameMapped.value;
  return true;
});

const nameMapped = computed(() => Object.values(mapping.value).includes('name'));
const mappedFields = computed(() => availableFields.value.filter((f) => Object.values(mapping.value).includes(f.key)));

function previewValue(row: Record<string, unknown>, field: ImportField) {
  const raw = Object.keys(mapping.value).filter((c) => mapping.value[c] === field.key).map((c) => row[c]).find((v) => v !== '' && v != null);
  if (raw === undefined) return '';
  return field.number ? parseNumber(raw) : String(raw).trim();
}

function reasonText(item: Skipped) {
  const params = { ...item.params };
  if (typeof params.field === 'string') params.field = getFieldLabel(params.field);
  return i18n.t(`importExport.problems.${item.reason}`, params);
}

function skippedText(item: Skipped) {
  return i18n.t('importExport.skippedRow', { row: item.row, reason: reasonText(item) });
}

function saveSheet(rows: unknown[][] | Record<string, unknown>[], fileName: string) {
  const sheet = Array.isArray(rows[0]) ? XLSX.utils.aoa_to_sheet(rows as unknown[][]) : XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, selectedEntityLabel.value.slice(0, 31) || 'Sheet1');
  XLSX.writeFile(workbook, fileName);
}

/** Headers only, in the user's language (they auto-match on upload); an example row would be imported. */
function downloadTemplate() {
  saveSheet([availableFields.value.map((f) => f.title)], `stockmachine-${selectedEntity.value}-template.xlsx`);
}

/** The skipped rows as uploaded plus a Problem column, so they can be fixed and imported again. */
function downloadSkipped() {
  const problem = i18n.t('importExport.problemColumn');
  const rows = checked.value.skipped.map((item) => ({ ...rawData.value[item.row - 2], [problem]: reasonText(item) }));
  saveSheet(rows, `stockmachine-${selectedEntity.value}-skipped.xlsx`);
}

// Rows are saved into one location; "all locations" (id 0) has nowhere to put them.
const locationName = computed(() => (auth.currentLocationId ? auth.locations.find((l) => l.id === auth.currentLocationId)?.name ?? '' : ''));

function getFieldLabel(key: string) {
  return availableFields.value.find(f => f.key === key)?.title ?? key;
}

watch(() => props.modelValue, (val) => {
  if (val) {
    step.value = '1';
    file.value = null;
    rawData.value = [];
    fileColumns.value = [];
    mapping.value = {};
    selectedEntity.value = '';
    snapshotPayload.value = null;
    checked.value = { keep: [], skipped: [] };
    result.value = '';
    error.value = '';
  }
});

function onEntitySelected() {
  file.value = null;
  rawData.value = [];
  fileColumns.value = [];
  mapping.value = {};
  snapshotPayload.value = null;
  error.value = '';
}

async function handleFileUpload(v: any) {
  const f = Array.isArray(v) ? v[0] : v;
  error.value = '';
  rawData.value = [];
  fileColumns.value = [];
  mapping.value = {};
  snapshotPayload.value = null;
  checked.value = { keep: [], skipped: [] };
  if (!f) return;

  const reader = new FileReader();
  if (selectedEntity.value === 'snapshot') {
    reader.onload = (e) => {
      try {
        snapshotPayload.value = JSON.parse(e.target?.result as string);
      } catch {
        error.value = i18n.t('importExport.invalidJson');
      }
    };
    reader.readAsText(f);
  } else {
    reader.onload = (e) => {
      let json: Record<string, unknown>[];
      try {
        const bytes = new Uint8Array(e.target?.result as ArrayBuffer);
        const ext = f.name.split('.').pop()?.toLowerCase();
        if (ext === 'json') {
          json = JSON.parse(decodeText(bytes));
          if (!Array.isArray(json) || json.some((r) => !r || typeof r !== 'object' || Array.isArray(r))) throw new Error('not rows');
        } else {
          // CSV is decoded here (SheetJS misreads UTF-8 without a BOM) and kept as text, so "12,50" is not read as 1250.
          const workbook = ext === 'csv' || ext === 'txt'
            ? XLSX.read(decodeText(bytes), { type: 'string', raw: true })
            : XLSX.read(bytes, { type: 'array' });
          // defval keeps columns that are empty in the first row, so they can still be mapped.
          json = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
        }
      } catch {
        error.value = i18n.t('importExport.unreadableFile');
        return;
      }
      if (json.length === 0) {
        error.value = i18n.t('importExport.emptyFile');
        return;
      }
      rawData.value = json;
      fileColumns.value = [...new Set(json.flatMap((row) => Object.keys(row)))];
      fileColumns.value.forEach(col => {
        const header = col.trim().toLowerCase();
        const match = availableFields.value.find(f => [f.key, f.label, f.title].some(n => n.toLowerCase() === header));
        if (match) mapping.value[col] = match.key;
      });
    };
    reader.readAsArrayBuffer(f);
  }
}

async function nextStep() {
  if (step.value === '1') step.value = '2';
  else if (step.value === '2') {
    if (selectedEntity.value === 'snapshot') {
      step.value = '4';
      loading.value = true;
      try {
        await apiFetch('/snapshots/catalog/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ snapshot: snapshotPayload.value, dryRun: true })
        });
        error.value = '';
      } catch (err: any) {
        error.value = err.message || i18n.t('importExport.previewFailed');
      } finally {
        loading.value = false;
      }
    } else {
      step.value = '3';
    }
  }
  else if (step.value === '3') {
    loading.value = true;
    try {
      const existing = (await apiFetch(`/${selectedEntity.value}`)) as { data: { name: string }[] };
      checked.value = checkRows(rawData.value, mapping.value, availableFields.value, new Set(existing.data.map((r) => nameKey(r.name))));
      step.value = '4';
    } catch (err: any) {
      error.value = err.message || i18n.t('importExport.importFailed');
    } finally {
      loading.value = false;
    }
  }
}

/** Name -> id for each relation column in use; missing names are created in one request. */
async function relationIds(rows: Record<string, unknown>[]): Promise<Record<string, Map<string, number>>> {
  const ids: Record<string, Map<string, number>> = {};
  const used = availableFields.value.filter((f) => f.fk && f.endpoint && Object.values(mapping.value).includes(f.key));
  for (const field of used) {
    const existing = (await apiFetch(`/${field.endpoint}`)) as { data: { id: number; name: string }[] };
    const map = new Map(existing.data.map((row) => [nameKey(row.name), row.id]));
    const missing = relationNames(rows, mapping.value, field.key).filter((name) => !map.has(nameKey(name)));
    if (missing.length > 0) {
      const created = (await apiFetch(`/${field.endpoint}/import/bulk`, {
        method: 'POST',
        body: JSON.stringify({ items: missing.map((name) => ({ name })) }),
      })) as { data: { id: number; name: string }[] };
      for (const row of created.data) map.set(nameKey(row.name), row.id);
    }
    ids[field.fk as string] = map;
  }
  return ids;
}

async function executeImport() {
  loading.value = true;
  error.value = '';
  try {
    if (selectedEntity.value === 'snapshot') {
      await apiFetch('/snapshots/catalog/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshot: snapshotPayload.value, dryRun: false })
      });
      result.value = i18n.t('importExport.snapshotDone');
    } else {
      const rows = checked.value.keep;
      const mappedData = toImportBodies(rows, mapping.value, availableFields.value, await relationIds(rows));
      const endpoint = selectedEntity.value;
      // One request, saved all or nothing: row-by-row requests hit the server's rate limit past ~100 rows.
      await apiFetch(`/${endpoint}/import/bulk`, {
        method: 'POST',
        body: JSON.stringify(endpoint === 'products' ? { products: mappedData } : { items: mappedData }),
      });
      result.value = i18n.t('importExport.importDone', { total: mappedData.length, entity: selectedEntityLabel.value });
    }
  } catch (err: any) {
    error.value = err.message?.includes('Product limit reached')
      ? i18n.t('importExport.planLimit', { count: checked.value.keep.length })
      : err.message || i18n.t('importExport.importFailed');
  } finally {
    loading.value = false;
  }
}

function close() {
  emit('update:modelValue', false);
  // The lists on screen were loaded before the import (desktop keeps a local copy), so reload them.
  if (result.value) window.location.reload();
}
</script>
