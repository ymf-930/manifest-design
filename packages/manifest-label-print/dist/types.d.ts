export type PrintEngine = 'browser' | 'clodop';
export interface PrintComponent {
    id?: string;
    type?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    [key: string]: unknown;
}
export interface PrintCanvasConfig {
    width: number;
    height: number;
    unit: string;
    zoom?: number;
    showGrid?: boolean;
    showRuler?: boolean;
    showGuides?: boolean;
    [key: string]: unknown;
}
export interface DesignTemplateSnapshot {
    components: PrintComponent[];
    canvasConfig: PrintCanvasConfig;
}
export interface PrintTemplate {
    schemaVersion: '1.0';
    source: string;
    components: PrintComponent[];
    canvasConfig: PrintCanvasConfig;
}
export interface PrintJobOptions {
    engine: PrintEngine;
    copies?: number;
    preview?: boolean;
    printerName?: string;
}
export interface PrintJobResult {
    success: boolean;
    message?: string;
    error?: unknown;
}
export interface PrintAdapter {
    readonly engine: PrintEngine;
    isAvailable: () => boolean | Promise<boolean>;
    print: (template: PrintTemplate, options: PrintJobOptions) => Promise<PrintJobResult>;
}
