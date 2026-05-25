import type { DesignTemplateSnapshot, PrintCanvasConfig, PrintComponent, PrintTemplate } from './types.js';
type LegacyTemplateInput = DesignTemplateSnapshot | {
    data?: unknown;
    components?: unknown;
    canvasConfig?: Partial<PrintCanvasConfig>;
} | PrintComponent[];
export declare const normalizeTemplateInput: (input: LegacyTemplateInput) => DesignTemplateSnapshot;
export declare const toPrintTemplate: (input: LegacyTemplateInput) => PrintTemplate;
export {};
