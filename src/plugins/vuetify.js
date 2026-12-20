import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import theme from './themes/theme'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import { VFileUpload } from 'vuetify/labs/VFileUpload'

export default createVuetify({
  components: {
    ...components,
    VFileUpload,
  },
  directives,
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: 'default-dark',
    themes: theme.themes,
  },
  // Quiet CPM shapes for a tool used all day, the same as the web app.
  defaults: {
    VCard: { elevation: 0, border: true, rounded: 0 },
    VBtn: { variant: 'flat', rounded: 0 },
    VTextField: { variant: 'outlined', rounded: 0, density: 'comfortable' },
    VTextarea: { variant: 'outlined', rounded: 0 },
    VSelect: { variant: 'outlined', rounded: 0, density: 'comfortable' },
    VAutocomplete: { variant: 'outlined', rounded: 0, density: 'comfortable' },
    VTable: { density: 'compact' },
    VDataTable: { density: 'compact' },
    VAlert: { rounded: 0 },
    VChip: { label: true },
    VListItem: { rounded: 0 },
    VAppBar: { elevation: 0 },
    VToolbar: { elevation: 0 },
  },
})