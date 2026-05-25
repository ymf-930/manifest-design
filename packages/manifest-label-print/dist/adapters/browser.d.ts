import type { PrintAdapter, PrintJobOptions, PrintJobResult, PrintTemplate } from '../types.js';
export declare class BrowserPrintAdapter implements PrintAdapter {
    readonly engine: "browser";
    isAvailable(): boolean;
    print(_template: PrintTemplate, options: PrintJobOptions): Promise<PrintJobResult>;
}
