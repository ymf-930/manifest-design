# manifest-label-designer

Vue 3 label designer component extracted from `manifest-design`.

## What This Package Provides

- A ready-to-use visual label designer component.
- Built-in component panel, canvas, property panel, layer panel, variable panel and template library.
- Integration with `manifest-label-print` for browser and CLodop printing.
- Export and import support for the existing manifest label template JSON format.

## Install

```bash
npm install manifest-label-designer manifest-label-print
```

Install peer dependencies in the host app if they are not already present:

```bash
npm install vue pinia ant-design-vue @ant-design/icons-vue jsbarcode qrcode html2canvas
```

## Required Styles

The designer ships its own CSS file. Import it explicitly in your app entry.

```ts
import 'ant-design-vue/dist/reset.css'
import 'manifest-label-designer/style.css'
```

If `manifest-label-designer/style.css` is missing, the component can render with broken layout, unstyled panels, incorrect canvas sizing or misplaced toolbars.

## Minimal Vue Setup

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import 'manifest-label-designer/style.css'
import { ManifestLabelDesigner } from 'manifest-label-designer'
import App from './App.vue'

const app = createApp(App)

app.use(createPinia())
app.use(Antd)
app.component('ManifestLabelDesigner', ManifestLabelDesigner)
app.mount('#app')
```

```vue
<template>
  <div class="designer-page">
    <ManifestLabelDesigner />
  </div>
</template>

<style scoped>
.designer-page {
  height: 100vh;
  min-height: 620px;
}
</style>
```

## Plugin Setup

You can also register the package as a Vue plugin.

```ts
import { ManifestLabelDesignerPlugin } from 'manifest-label-designer'

app.use(ManifestLabelDesignerPlugin)
```

## Peer Dependencies

The host app must provide these packages:

- `vue`
- `pinia`
- `ant-design-vue`
- `@ant-design/icons-vue`
- `jsbarcode`
- `qrcode`
- `html2canvas`
- `manifest-label-print`

## Print Integration Notes

`manifest-label-designer` uses `manifest-label-print` for print actions. For CLodop printing, make sure the host app can load `LodopFuncs.js` and that the local CLodop service is running.

The designer produces template data with:

- `components`
- `canvasConfig`
- component coordinates in millimeters
- text, barcode, qrcode, table, image and shape component definitions

This template data can be passed to `manifest-label-print` through `toPrintTemplate` and `executePrint`.

## Common Issues

### Layout Looks Broken

Confirm both CSS files are imported:

```ts
import 'ant-design-vue/dist/reset.css'
import 'manifest-label-designer/style.css'
```

Also give the designer container a stable height:

```css
.designer-page {
  height: 100vh;
  min-height: 620px;
}
```

### Pinia Store Error

Call `app.use(createPinia())` before mounting the app.

### Ant Design Components Are Unstyled

Import `ant-design-vue/dist/reset.css` and call `app.use(Antd)`.

### CLodop Cannot Print

Install and start CLodop locally, then verify the helper script URL is reachable.

## Exports

```ts
import ManifestLabelDesigner from 'manifest-label-designer'
import { ManifestLabelDesigner, ManifestLabelDesignerPlugin } from 'manifest-label-designer'
import 'manifest-label-designer/style.css'
```
