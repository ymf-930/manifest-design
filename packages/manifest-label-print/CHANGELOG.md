# Changelog

All notable changes to this project will be documented in this file.

## [0.1.3] - 2026-05-25

### Added

- CLodop setup utilities: `ensureClodopReady`, `ensureClodopHelperLoaded`, `isClodopRuntimeReady`, `formatClodopDiagnostics`.
- Configurable `scriptUrl` for loading `LodopFuncs.js` from the host application.
- Detailed README with six integration patterns (browser, CLodop native, CLodop image, Vue, legacy data, adapters).

## [0.1.2] - 2026-05-25

### Changed

- Republish with verified build artifacts.

## [0.1.1] - 2026-05-22

### Added

- Print mode support (`image` / `native`) for CLodop engine.
- `html2canvas` dependency for browser snapshot printing.

## [0.1.0] - 2026-05-21

### Added

- Initial public package structure for `manifest-label-print`.
- Template normalization API (`toPrintTemplate`, `normalizeTemplateInput`).
- Print execution service with engine resolution and browser fallback.
- Built-in adapters: `BrowserPrintAdapter`, `ClodopPrintAdapter`.
- Print engine preference storage with legacy key migration:
  `manifest-print-engine`, `print_engine`, `label_print_engine`.
