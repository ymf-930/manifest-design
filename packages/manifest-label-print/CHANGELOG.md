# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-05-21

### Added

- Initial public package structure for `manifest-label-print`.
- Template normalization API (`toPrintTemplate`, `normalizeTemplateInput`).
- Print execution service with engine resolution and browser fallback.
- Built-in adapters: `BrowserPrintAdapter`, `ClodopPrintAdapter`.
- Print engine preference storage with legacy key migration:
  `manifest-print-engine`, `print_engine`, `label_print_engine`.
