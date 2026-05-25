import type { PrintAdapter, PrintJobOptions, PrintJobResult, PrintTemplate } from '../types.js';
export declare class ClodopPrintAdapter implements PrintAdapter {
    readonly engine: "clodop";
    isAvailable(): boolean;
    print(template: PrintTemplate, options: PrintJobOptions): Promise<PrintJobResult>;
}
