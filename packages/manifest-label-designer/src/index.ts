import type { App, Plugin } from 'vue'
import ManifestLabelDesigner from './views/index.vue'

export { ManifestLabelDesigner }

export const ManifestLabelDesignerPlugin: Plugin = {
  install(app: App) {
    app.component('ManifestLabelDesigner', ManifestLabelDesigner)
  }
}

export default ManifestLabelDesigner