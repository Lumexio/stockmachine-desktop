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
            </v-stepper-window-item>

            <v-stepper-window-item value="3">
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
              <template v-if="selectedEntity === 'snapshot'">
                <v-alert type="success" variant="tonal" v-if="!error && !loading">
                  {{ i18n.t('importExport.snapshotValid') }}
                </v-alert>
              </template>
              <template v-else>
                <v-alert type="success" variant="tonal">
                  {{ i18n.t('importExport.ready', { count: rawData.length, entity: selectedEntityLabel }) }}
                </v-alert>
                <div class="mt-4">
                  <strong>{{ i18n.t('importExport.mappedFields') }}</strong>
                  <ul>
                    <li v-for="(dbField, fileCol) in mapping" :key="fileCol">
                      <span v-if="dbField">{{ fileCol }} &rarr; {{ getFieldLabel(dbField) }}</span>
                    </li>
                  </ul>
                </div>
              </template>
            </v-stepper-window-item>
          </v-stepper-window>
        </v-stepper>
        <v-alert v-if="error" type="error" class="mt-4" data-test="import-error">{{ error }}</v-alert>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer></v-spacer>
        <v-btn v-if="Number(step) > 1" variant="text" @click="step = String(Number(step) - 1)">{{ i18n.t('importExport.back') }}</v-btn>
        <v-btn v-if="Number(step) < 4" data-test="import-next" color="primary" variant="elevated" @click="nextStep" :disabled="!canGoNext">{{ i18n.t('importExport.next') }}</v-btn>
        <v-btn v-if="step === '4'" color="success" variant="elevated" @click="executeImport" :loading="loading" :disabled="!!error">{{ i18n.t('importExport.importBtn') }}</v-btn>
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
import { type ImportField, nameKey, relationNames, toImportBodies } from './import-rows';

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

const entities = computed(() => [
  ...['products', 'categories', 'shelves', 'racks', 'suppliers'].map((value) => ({ value, label: i18n.t(`navigation.${value}`) })),
  { value: 'snapshot', label: i18n.t('importExport.snapshotEntity') },
]);

const selectedEntityLabel = computed(() => entities.value.find(e => e.value === selectedEntity.value)?.label || '');

// label is the English column name a file may already use; the shown title is translated.
const formFieldsMap: Record<string, ImportField[]> = {
  products: [
    { key: 'name', label: 'Name' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'description', label: 'Description' },
    { key: 'category_name', label: 'Category Name', fk: 'category_id', endpoint: 'categories' },
    { key: 'shelve_name', label: 'Shelf Name', fk: 'shelve_id', endpoint: 'shelves' }
  ],
  categories: [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' }
  ],
  shelves: [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' }
  ],
  racks: [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    { key: 'shelve_name', label: 'Shelf Name', fk: 'shelve_id', endpoint: 'shelves' }
  ],
  suppliers: [
    { key: 'name', label: 'Name' },
    { key: 'contact_name', label: 'Contact Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' }
  ]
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
  return true;
});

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
        const workbook = XLSX.read(e.target?.result, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        // defval keeps columns that are empty in the first row, so they can still be mapped.
        json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
      } catch {
        error.value = i18n.t('importExport.unreadableFile');
        return;
      }
      if (json.length === 0) {
        error.value = i18n.t('importExport.emptyFile');
        return;
      }
      rawData.value = json;
      fileColumns.value = Object.keys(json[0]);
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
  else if (step.value === '3') step.value = '4';
}

/** Name -> id for each relation column in use; names that do not exist yet are created. */
async function relationIds(): Promise<Record<string, Map<string, number>>> {
  const ids: Record<string, Map<string, number>> = {};
  const used = availableFields.value.filter((f) => f.fk && f.endpoint && Object.values(mapping.value).includes(f.key));
  for (const field of used) {
    const existing = (await apiFetch(`/${field.endpoint}`)) as { data: { id: number; name: string }[] };
    const map = new Map(existing.data.map((row) => [nameKey(row.name), row.id]));
    for (const name of relationNames(rawData.value, mapping.value, field.key)) {
      if (map.has(nameKey(name))) continue;
      const created = (await apiFetch(`/${field.endpoint}`, {
        method: 'POST',
        body: JSON.stringify({ name }),
      })) as { data: { id: number } };
      map.set(nameKey(name), created.data.id);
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
      alert(i18n.t('importExport.snapshotDone'));
      window.location.reload();
    } else {
      const mappedData = toImportBodies(rawData.value, mapping.value, availableFields.value, await relationIds());

      const endpoint = selectedEntity.value;
      const failedRows: any[] = [];
      let successCount = 0;

      // Batch requests to prevent browser freeze and handle partial failures
      const BATCH_SIZE = 10;
      for (let i = 0; i < mappedData.length; i += BATCH_SIZE) {
        const batch = mappedData.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(async (item) => {
          try {
            await apiFetch(`/${endpoint}`, {
              method: 'POST',
              body: JSON.stringify(item)
            });
            successCount++;
          } catch (e: any) {
            failedRows.push({ item, error: e.message || 'Import failed' });
          }
        }));
      }

      const counts = { ok: successCount, total: mappedData.length, failed: failedRows.length, entity: selectedEntityLabel.value };
      if (failedRows.length > 0) {
        const blob = new Blob([JSON.stringify(failedRows, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `import-errors-${endpoint}.json`;
        a.click();
        URL.revokeObjectURL(url);
        alert(i18n.t('importExport.importPartial', counts));
      } else {
        alert(i18n.t('importExport.importDone', counts));
      }
      window.location.reload();
    }
    close();
  } catch (err: any) {
    error.value = err.message || i18n.t('importExport.importFailed');
  } finally {
    loading.value = false;
  }
}

function close() {
  emit('update:modelValue', false);
}
</script>
