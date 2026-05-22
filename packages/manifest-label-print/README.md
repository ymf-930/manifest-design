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

## Quick Start

```ts
import {
  toPrintTemplate,
  executePrint,
  getPreferredPrintEngine,
  setPreferredPrintEngine
} from 'manifest-label-print'

const input = {
  components: [],
  canvasConfig: { width: 60, height: 40, unit: 'mm' }
}

const template = toPrintTemplate(input)

setPreferredPrintEngine('browser')
await executePrint(template, {
  engine: getPreferredPrintEngine()
})
```

## API

- `toPrintTemplate(input)`:
  Normalize `components/canvasConfig`, legacy `{ data }`, or component-array inputs.
- `executePrint(template, options)`:
  Execute print by selected engine and fallback to browser print when needed.
- `getPreferredPrintEngine()` / `setPreferredPrintEngine(engine)`:
  Read/write print engine preference with legacy key migration support.
- `BrowserPrintAdapter` / `ClodopPrintAdapter`:
  Built-in engine adapters.

## Build

```bash
npm run build
```

## Release

```bash
npm version patch
npm publish --access public
```
