# STOCKMACHINE Desktop

[![AI Ready](https://img.shields.io/badge/AI--Ready-yes-brightgreen?style=flat)](https://github.com/johnpapa/ai-ready)

Electron (Electron Forge, Vue 3, Vuetify) desktop app for STOCKMACHINE, for
Windows and Linux. It keeps a local copy of the data so it works offline and
syncs with the backend when online.

Downloads: GitHub Releases of this repository (Windows `.exe`, Linux `.deb`).

The full feature matrix (web, desktop, mobile), plan limits and MVP status are
in [`../MVP.md`](../MVP.md) in the StockMachine workspace folder.

## Features

- Sign up, sign in, password reset and change, and email confirmation (a banner
  asks for the emailed code until it is entered).
- Organizations, locations and member invitations.
- Products, categories, shelves, racks and suppliers, with barcodes.
- Stock entry and withdrawal, and the dashboard.
- Offline use: a local database (IndexedDB) plus a queue of changes that syncs
  when the connection returns.
- Import wizard: Excel (all plans), CSV and JSON (Pro and Max), with row
  preview, skipped-row list, templates and all-or-nothing saves.
- Export wizard: re-importable Excel, or a JSON catalog backup (Pro and Max);
  CSV export from the Data menu.
- Plan upgrade through Stripe checkout.
- Five languages (en, es, fr, ja, ru), light and dark themes.

Not available on desktop yet: a History screen, Google Drive sync (it points to
the web app), PDF reports, team member removal or role changes. See `MVP.md`.

## Setup

```bash
npm ci
npm start
```

`xlsx` is installed from `vendor/xlsx-0.20.3.tgz` (the SheetJS release with the
security fixes; npm only has 0.18.5). Keep that file in the repository.

## Validation

```bash
npm test
npm run make   # or make-win / make-linux for one platform
```

There is no linter for this repository yet.

## Releases

Pushing a `v*` tag runs `.github/workflows/release-desktop.yml`, which builds
the Windows and Linux installers and publishes a GitHub Release. Merge to
`master` first, then tag (for example `v1.0.116`).

## Contributing

Create a focused branch. Keep `contextIsolation: true` and
`nodeIntegration: false`, expose Electron APIs only through the preload bridge,
preserve the offline database behavior, and update all five locale files for
visible text. Run the validation commands above before opening a pull request.
