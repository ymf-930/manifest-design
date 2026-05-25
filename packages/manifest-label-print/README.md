# manifest-label-print

`manifest-design` 的标签打印模块，提供模板标准化、浏览器打印与 CLodop 打印能力。

## 安装

```bash
npm i manifest-label-print
```

## 包内能力

| 模块 | 说明 |
|------|------|
| 模板转换 | `toPrintTemplate` / `normalizeTemplateInput` |
| 浏览器打印 | `executePrint({ engine: 'browser' })` |
| CLodop 打印 | `executePrint({ engine: 'clodop' })`，支持原生 / 截图模式 |
| CLodop 环境工具 | `ensureClodopReady` / `isClodopRuntimeReady` / `formatClodopDiagnostics` |

> **说明**：本包不包含可视化设计器 UI，也不捆绑 `LodopFuncs.js`。业务项目需自行放置 helper 脚本并安装 CLodop 本地服务。

---

## 使用前准备

### 浏览器打印

无需额外依赖，页面中准备好标签预览 DOM 即可。

### CLodop 打印

1. 在本机安装并启动 [CLodop 打印服务](http://www.lodop.net/)（默认端口 `8000` / `18000`）
2. 将官方 `LodopFuncs.js` 放到业务项目静态资源目录，例如 `public/LodopFuncs.js`
3. 打印前调用 `ensureClodopReady({ scriptUrl: '/LodopFuncs.js' })`

---

## 使用方式

### 方式一：浏览器截图打印（最简）

适合快速集成、无 CLodop 环境时使用。对页面上的标签预览 DOM 截图后调用系统打印。

```ts
import { toPrintTemplate, executePrint } from 'manifest-label-print'

const designJson = {
  components: [
    {
      id: 'text-1',
      type: 'text',
      x: 5,
      y: 8,
      width: 50,
      height: 10,
      content: '商品名称：示例',
      fontSize: 14,
      color: '#333'
    }
  ],
  canvasConfig: { width: 60, height: 40, unit: 'mm' }
}

const template = toPrintTemplate(designJson)
const target = document.querySelector('.preview-canvas') as HTMLElement | null

const result = await executePrint(template, {
  engine: 'browser',
  target
})

if (!result.success) {
  console.error(result.message)
}
```

**要点**

- `target` 必填，指向与标签尺寸一致的预览容器
- 不依赖 CLodop，任意现代浏览器可用

---

### 方式二：CLodop 原生模式打印（推荐）

适合标签机场景。按组件 JSON 下发 CLodop 指令（文本、条码、二维码、线条、矩形等），打印精度高、速度快。

```ts
import {
  toPrintTemplate,
  executePrint,
  ensureClodopReady,
  formatClodopDiagnostics
} from 'manifest-label-print'

const designJson = {
  components: [
    {
      id: 'title',
      type: 'text',
      x: 5,
      y: 5,
      width: 50,
      height: 8,
      content: '示例商品',
      fontSize: 14,
      fontWeight: 'bold'
    },
    {
      id: 'barcode',
      type: 'barcode',
      x: 8,
      y: 20,
      width: 44,
      height: 10,
      content: '123456789012',
      format: 'Code128'
    }
  ],
  canvasConfig: { width: 60, height: 40, unit: 'mm' }
}

const diagnostics = await ensureClodopReady({ scriptUrl: '/LodopFuncs.js' })
if (!diagnostics.ready) {
  alert(formatClodopDiagnostics(diagnostics))
  throw new Error(diagnostics.message)
}

const template = toPrintTemplate(designJson)
const result = await executePrint(template, {
  engine: 'clodop',
  mode: 'native',
  preview: true // true=预览，false=直接打印
})

if (!result.success) {
  console.error(result.message)
}
```

**要点**

- 原生模式**不依赖 DOM**，`target` 可省略
- 组件需为 CLodop 支持的类型（`text` / `barcode` / `qrcode` / `horizontal-line` / `vertical-line` / `rectangle` / `image`）
- 含旋转、透明度或不支持类型时会自动降级为截图模式（需 `target`）

---

### 方式三：CLodop 截图模式打印

适合复杂布局或原生模式无法渲染的模板。对 DOM 截图后通过 CLodop 打印图片。

```ts
import {
  toPrintTemplate,
  executePrint,
  ensureClodopReady,
  formatClodopDiagnostics
} from 'manifest-label-print'

const diagnostics = await ensureClodopReady({ scriptUrl: '/LodopFuncs.js' })
if (!diagnostics.ready) {
  throw new Error(formatClodopDiagnostics(diagnostics))
}

const template = toPrintTemplate(designJson)
const target = document.querySelector('.preview-canvas') as HTMLElement | null

const result = await executePrint(template, {
  engine: 'clodop',
  mode: 'image',
  target,
  preview: true
})
```

**要点**

- `target` 必填
- 与浏览器打印类似，但走 CLodop 预览/打印窗口，便于指定标签打印机

---

### 方式四：Vue 3 组件内集成

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  toPrintTemplate,
  executePrint,
  ensureClodopReady,
  formatClodopDiagnostics,
  type PrintEngine,
  type PrintMode
} from 'manifest-label-print'

const props = defineProps<{
  designJson: { components: unknown[]; canvasConfig: Record<string, unknown> }
}>()

const canvasRef = ref<HTMLElement | null>(null)
const engine = ref<PrintEngine>('browser')
const mode = ref<PrintMode>('native')

const handlePrint = async () => {
  if (engine.value === 'clodop') {
    const diagnostics = await ensureClodopReady({ scriptUrl: '/LodopFuncs.js' })
    if (!diagnostics.ready) {
      window.alert(formatClodopDiagnostics(diagnostics))
      return
    }
  }

  const template = toPrintTemplate(props.designJson)
  const result = await executePrint(template, {
    engine: engine.value,
    mode: mode.value,
    target: canvasRef.value,
    preview: engine.value === 'clodop'
  })

  if (!result.success) {
    window.alert(result.message || '打印失败')
  }
}
</script>

<template>
  <div ref="canvasRef" class="preview-canvas">
    <!-- 根据 designJson 渲染标签内容 -->
  </div>
  <button type="button" @click="handlePrint">打印</button>
</template>
```

---

### 方式五：兼容旧版模板数据

支持多种输入格式，便于从旧系统或设计器迁移：

```ts
import { normalizeTemplateInput, toPrintTemplate } from 'manifest-label-print'

// 标准格式
toPrintTemplate({ components: [], canvasConfig: { width: 60, height: 40, unit: 'mm' } })

// 旧版 { data } 字段
toPrintTemplate({ data: components, canvasConfig: { width: 60, height: 40, unit: 'mm' } })

// 仅组件数组（使用默认 60×40mm 画布）
toPrintTemplate(components)

// 仅标准化，不包装 schemaVersion
normalizeTemplateInput(designJson)
```

---

### 方式六：直接使用适配器 + 偏好存储

```ts
import {
  BrowserPrintAdapter,
  ClodopPrintAdapter,
  executePrint,
  getPreferredPrintEngine,
  setPreferredPrintEngine,
  getPreferredPrintMode,
  setPreferredPrintMode,
  isClodopRuntimeReady
} from 'manifest-label-print'

setPreferredPrintEngine('clodop')
setPreferredPrintMode('native')

if (getPreferredPrintEngine() === 'clodop' && !isClodopRuntimeReady()) {
  // 先加载 CLodop 环境
}

const adapters = [new BrowserPrintAdapter(), new ClodopPrintAdapter()]
await executePrint(template, {
  engine: getPreferredPrintEngine(),
  mode: getPreferredPrintMode(),
  target: previewElement
}, adapters)
```

偏好会写入 `localStorage`，并自动迁移旧键名：`print_engine`、`label_print_engine`、`print_mode`、`label_print_mode`。

---

## API 参考

### 模板

| 方法 | 说明 |
|------|------|
| `toPrintTemplate(input)` | 转为带 `schemaVersion` 的打印模板 |
| `normalizeTemplateInput(input)` | 标准化为 `{ components, canvasConfig }` |

### 打印

| 方法 | 说明 |
|------|------|
| `executePrint(template, options, adapters?)` | 统一打印入口 |
| `resolvePrintAdapter(engine, adapters?, fallbackToBrowser?)` | 解析打印引擎 |
| `BrowserPrintAdapter` / `ClodopPrintAdapter` | 内置适配器 |

**`PrintJobOptions` 常用字段**

| 字段 | 类型 | 说明 |
|------|------|------|
| `engine` | `'browser' \| 'clodop'` | 打印引擎 |
| `mode` | `'image' \| 'native'` | CLodop 模式，默认 `image` |
| `target` | `HTMLElement \| null` | 截图目标；browser 必填，clodop image 必填 |
| `preview` | `boolean` | CLodop 是否预览 |
| `copies` | `number` | 份数 |
| `printerName` | `string` | CLodop 打印机名称 |

### CLodop 环境

| 方法 | 说明 |
|------|------|
| `ensureClodopReady(options?)` | 注入 helper 并等待 CLodop 就绪 |
| `ensureClodopHelperLoaded(options?)` | 同上，返回 `boolean` |
| `isClodopRuntimeReady()` | 同步检测是否已就绪 |
| `formatClodopDiagnostics(diagnostics)` | 格式化诊断信息 |

**`ClodopSetupOptions`**

| 字段 | 说明 |
|------|------|
| `scriptUrl` | `LodopFuncs.js` 地址，如 `'/LodopFuncs.js'` |
| `timeoutMs` | 超时毫秒，默认 `8000` |
| `scriptId` | 注入 script 标签的 id，默认 `manifest-clodop-helper` |

---

## 行为说明

- 浏览器引擎固定为截图打印，必须提供 `options.target`
- CLodop `native` 模式在不支持时会自动降级为 `image` 模式
- CLodop 环境工具**不包含** `LodopFuncs.js` 文件本身，需业务项目自行提供
- 设计器 UI 不在本包范围内，请配合 `manifest-design` 主项目或自建渲染层使用

---

## 开发与发布

```bash
# 在 monorepo 根目录
npm run build:print-package

# 在 packages/manifest-label-print
npm version patch
npm publish --access public --registry https://registry.npmjs.org/
```

## License

MIT
