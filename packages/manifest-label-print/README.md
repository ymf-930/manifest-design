# manifest-label-print

Reusable label print module for `manifest-design`.

## Install

```bash
npm i manifest-label-print
```

## Features

- Template normalization (`components/canvasConfig`, legacy `data`, array input)
- Print engine abstraction (`browser` and `clodop`)
- Engine preference storage with legacy key migration
- Browser engine prints canvas snapshot (`target` is required)
- Print mode applies to CLodop engine (`native` falls back to `image` when unsupported)

## Quick Start

```ts
import {
  toPrintTemplate,
  executePrint,
  getPreferredPrintEngine,
  setPreferredPrintEngine,
  setPreferredPrintMode
} from 'manifest-label-print'

const input = {
  components: [],
  canvasConfig: { width: 60, height: 40, unit: 'mm' }
}

const template = toPrintTemplate(input)
const printTarget = document.querySelector('.preview-canvas') as HTMLElement | null

setPreferredPrintEngine('browser')
setPreferredPrintMode('image')
await executePrint(template, {
  engine: getPreferredPrintEngine(),
  target: printTarget
})
```

## API

- `toPrintTemplate(input)`:
  Normalize `components/canvasConfig`, legacy `{ data }`, or component-array inputs.
- `executePrint(template, options)`:
  Execute print by selected engine and fallback to browser print when needed.
- `getPreferredPrintEngine()` / `setPreferredPrintEngine(engine)`:
  Read/write print engine preference with legacy key migration support.
- `getPreferredPrintMode()` / `setPreferredPrintMode(mode)`:
  Read/write print mode preference with legacy key migration support.
- `BrowserPrintAdapter` / `ClodopPrintAdapter`:
  Built-in engine adapters.

## Behavior Notes

- Browser engine always uses snapshot printing and requires `options.target`.
- Print mode (`image` / `native`) is used by CLodop engine.
- If CLodop native mode cannot render a template, it automatically falls back to image mode.

## Build

```bash
npm run build
```

## Release

```bash
npm version patch
npm publish --access public
```
