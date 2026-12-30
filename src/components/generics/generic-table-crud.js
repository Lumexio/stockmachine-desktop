import { h, ref, computed, onMounted, onUnmounted, inject, nextTick } from 'vue';
import { onBarcodeScan } from '../../utils/barcode-scanner.js';
import { useAuthStore } from '../../store/auth';
import { useGenericFetchQueries } from '../../api/generic-fetch-queries';
import { isPlanLimitReached } from '../../utils/plan-limits';
import ModalGeneric from './modal-generic';
import { useToast } from 'vue-toast-notification';
import {
  VTable,
  VToolbar,
  VBtn,
  VSpacer,
  VTextField,
  VIcon,
  VSkeletonLoader,
  VMenu,
  VList,
  VListItem,
  VListItemTitle
} from 'vuetify/components';
import { useI18nStore } from '../../store/i18n';

export default {
  name: 'GenericTableCrud',
  props: {
    title: String,
    columns: Array,
    mockData: Array,
    formFields: Array,
    endpoint: String,
    relations: Array,
    extraRowActions: Array,
  },
  setup(props) {
    const toast = useToast();
    const dialog = ref(null);
    const mode = ref('create');
    const selectedItem = ref(null);
    const search = ref('');
    const items = ref([]);
    const loading = ref(false);
    const formError = ref('');

    const auth = useAuthStore();
    const currentPlan = computed(() => auth.user?.organization?.plan_id || 'free');

    const itemsLimitReached = computed(() => {
      return isPlanLimitReached(currentPlan.value, items.value.length, props.endpoint);
    });

    const {
      fetchQuery,
      fetchRelatedData,
      createMutation,
      updateMutation,
      deleteMutation,
    } = useGenericFetchQueries(props.endpoint);
    const eventBus = inject('eventBus');
    const i18n = useI18nStore();

    const loadItems = async () => {
      loading.value = true;
      try {
        const data = await fetchRelatedData();

        switch (props.endpoint) {
          case 'products':
            items.value = data.products.map((product) => ({
              ...product,
              category_name:
                data.categories.find(
                  (category) => category.id === product.category_id,
                )?.name || '',
              shelve_name:
                data.shelves.find((shelve) => shelve.id === product.shelve_id)
                  ?.name || '',
              rack_name:
                data.racks.find((rack) => rack.id === product.rack_id)?.name ||
                '',
              supplier_name:
                data.suppliers.find((supplier) => supplier.id === product.supplier_id)?.name ||
                '',
            }));
            break;
          case 'categories':
            items.value = data.categories;
            break;
          case 'shelves':
            items.value = data.shelves;
            break;
          case 'racks':
            items.value = data.racks;
            break;
          case 'suppliers':
            items.value = data.suppliers;
            break;
          default:
            items.value = [];
            break;
        }
      } catch (error) {
        console.error('Error loading items:', error);
      } finally {
        loading.value = false;
      }
    };

    // Setup event listener with cleanup
    const handleRefresh = async () => {
      await loadItems();
      items.value = [...items.value]; // Force reactivity update
    };

    // A handheld scanner filters the table to the code; on products it also offers to adjust or create the item.
    const handleScan = (code) => {
      search.value = code;
      if (props.endpoint === 'products') {
        const product = items.value.find((item) => String(item.barcode ?? '').trim() === code) ?? null;
        eventBus.emit('barcode:scanned', { code, product });
      }
    };

    // Opens the create form with some fields filled in, for example the barcode a scanner just read.
    const openCreateWith = async (defaults = {}) => {
      openModal('create');
      await nextTick(); // the modal clears its fields when it switches to create; fill them after that
      props.formFields.forEach((field) => {
        if (field.key in defaults) field.value = defaults[field.key];
      });
    };

    let stopScanner = () => {};
    onMounted(() => {
      loadItems();
      eventBus.on('refreshData', handleRefresh);
      eventBus.on('crud:create', openCreateWith);
      stopScanner = onBarcodeScan(handleScan);
    });

    onUnmounted(() => {
      eventBus.off('refreshData', handleRefresh);
      eventBus.off('crud:create', openCreateWith);
      stopScanner();
    });

    const handleClear = () => {
      props.formFields.forEach((field) => {
        field.value = '';
      });
    };

    const openModal = (modalMode, item = null) => {
      mode.value = modalMode;
      formError.value = '';
      selectedItem.value = item;
      dialog.value?.handleOpen();
    };


    const handlers = {
      async create() {
        try {
          await createMutation(dialog.value?.valueItem);
          dialog.value?.handleClose();
          toast.success(i18n.t('messages.success.created'));
          handleClear();
          await loadItems();
          items.value = [...items.value]; // Force reactivity update
          eventBus.emit('refreshData');
        } catch (error) {
          console.error('Failed to create data:', error);
          formError.value = error.message || i18n.t('messages.error.create');
        }
      },
      async update() {
        try {
          await updateMutation(dialog.value?.valueItem);
          dialog.value?.handleClose();
          handleClear();
          toast.success(i18n.t('messages.success.updated'));
          await loadItems();
          items.value = [...items.value]; // Force reactivity update
          eventBus.emit('refreshData');
        } catch (error) {
          console.error('Failed to update data:', error);
          formError.value = error.message || i18n.t('messages.error.update');
        }
      },
      async delete() {
        try {
          await deleteMutation(selectedItem.value.id);
          dialog.value?.handleClose();
          toast.success(i18n.t('messages.success.deleted'));
          await loadItems();
          items.value = [...items.value]; // Force reactivity update
          eventBus.emit('refreshData');
        } catch (error) {
          console.error('Failed to delete data:', error);
          formError.value = error.message || i18n.t('messages.error.delete');
        }
      },
    };

    // Numeric fields (quantities, prices) align right so digits line up for scanning.
    const numericKeys = computed(() => new Set(props.formFields.filter((field) => field.type === 'number').map((field) => field.key)));
    const filteredItems = computed(() => {
      if (!search.value) return items.value;
      return items.value.filter((item) => {
        return props.columns.some((column) => {
          return String(item[column.key])
            .toLowerCase()
            .includes(search.value.toLowerCase());
        });
      });
    });

    const translatedColumns = computed(() =>
      props.columns.map((column) => ({
        ...column,
        title: `${i18n.t(`tables.${props.endpoint}.columns.${column.key}`)}`,
      })),
    );

    return () =>
      h('div', [
        h(VToolbar, { class: 'ma-1' }, () => [
          h('h2', i18n.t(`tables.${props.endpoint}.title`)),
          h(VSpacer),
          h(VTextField, {
            'max-width': '15rem',
            focused: true,
            density: 'compact',
            modelValue: search.value,
            'onUpdate:modelValue': (val) => (search.value = val),
            label: i18n.t('common.search'),
            'prepend-inner-icon': 'mdi-magnify',
            variant: 'outlined',
            'hide-details': true,
            'single-line': true,
          }),
          h(VSpacer),
            h(
              VBtn,
              {
                class: 'ml-2 mr-2 font-weight-bold px-6',
                onClick: () => openModal('create'),
                color: 'primary',
                elevation: '2',
                disabled: itemsLimitReached.value,
                title: itemsLimitReached.value ? 'Plan limit reached' : ''
              },
              () => [
                h(VIcon, { class: 'mr-2' }, () => 'mdi-plus'),
                i18n.t('actions.create')
              ]
            ),
          ]),

        loading.value
          ? h(VSkeletonLoader, { type: 'table', class: 'ma-2' })
          : h(
              VTable,
              { 'fixed-header': true, class: 'sm-table' },
              {
                default: () => [
                  h('thead', [
                    h('tr', [
                      ...translatedColumns.value.map((column) =>
                        h('th', { key: column.id, class: numericKeys.value.has(column.key) ? 'text-right' : undefined }, column.title),
                      ),
                      h('th', { class: 'text-right' }, i18n.t('common.actions')),
                    ]),
                  ]),
                  h(
                    'tbody',
                    filteredItems.value.map((data) =>
                      h('tr', { key: data.id }, [
                        ...props.columns.map((column) => {
                          const val = data[column.key];
                          const align = numericKeys.value.has(column.key) ? 'text-right' : undefined;
                          if (column.key === 'quantity' && Number(val) < Number(data.min_stock ?? 10)) {
                            return h('td', { key: column.id, class: align }, [
                              h('span', {}, String(val)),
                              h(VIcon, { color: 'warning', class: 'ml-2' }, () => 'mdi-alert'),
                            ]);
                          }
                          return h('td', { key: column.id, class: align }, val);
                        }),
                        h('td', { class: 'text-right' }, [
                          h('div', { class: 'd-inline-flex flex-nowrap ga-1' }, [
                            ...(props.extraRowActions || []).map((action) =>
                              h(VBtn, {
                                key: action.event,
                                onClick: () => eventBus.emit(action.event, data),
                                icon: true, size: 'small', variant: 'text',
                                color: action.color || undefined,
                                title: action.label, 'aria-label': action.label,
                              }, () => h(VIcon, () => action.icon)),
                            ),
                            h(VBtn, {
                              onClick: () => openModal('edit', data),
                              icon: true, size: 'small', variant: 'text',
                              title: i18n.t('actions.edit'), 'aria-label': i18n.t('actions.edit'),
                            }, () => h(VIcon, () => 'mdi-pencil')),
                            h(VBtn, {
                              onClick: () => openModal('delete', data),
                              icon: true, size: 'small', variant: 'text', color: 'error',
                              title: i18n.t('actions.delete'), 'aria-label': i18n.t('actions.delete'),
                            }, () => h(VIcon, () => 'mdi-delete')),
                          ]),
                        ]),
                      ]),
                    ),
                  ),
                ],
              },
            ),

        h(
          ModalGeneric,
          {
            ref: dialog,
            maxWidth: '500',
            title:
              mode.value === 'create'
                ? `${i18n.t(`tables.${props.endpoint}.create`)}`
                : mode.value === 'edit'
                ? `${i18n.t(`tables.${props.endpoint}.edit`)}`
                : `${i18n.t(`tables.${props.endpoint}.delete`)}`,
            formFields: props.formFields,
            mode: mode.value,
            endpoint: props.endpoint,
            item: selectedItem.value,
            relations: props.relations,
            error: formError.value,
          },
          {
            buttonAction: () =>
              mode.value === 'create'
                ? h(
                    VBtn,
                    {
                      onClick: handlers.create,
                      color: 'primary',
                      variant: 'elevated', // Change from tonal
                      elevation: '2', // Add elevation
                      class: 'px-4', // Add padding
                    },
                    () => [
                      i18n.t('actions.save'),
                      h(VIcon, { class: 'ml-2' }, () => 'mdi-check'),
                    ],
                  )
                : mode.value === 'edit'
                ? h(
                    VBtn,
                    {
                      onClick: handlers.update,
                      color: 'primary',
                      variant: 'elevated', // Change from tonal
                      elevation: '2', // Add elevation
                      class: 'px-4', // Add padding
                    },
                    () => [
                      i18n.t('actions.save'),
                      h(VIcon, { class: 'ml-2' }, () => 'mdi-check'),
                    ],
                  )
                : h(
                    VBtn,
                    {
                      onClick: handlers.delete,
                      color: 'secondary',
                      variant: 'elevated', // Change from tonal
                      elevation: '2', // Add elevation
                      class: 'px-4', // Add padding
                    },
                    () => [
                      i18n.t('actions.confirm'),
                      h(VIcon, { class: 'ml-2' }, () => 'mdi-check'),
                    ],
                  ),
          },
        ),

      ]);
  },
};



