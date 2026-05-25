import type { PrintAdapter, PrintEngine, PrintJobOptions, PrintJobResult, PrintTemplate } from './types.js';
export declare const resolvePrintAdapter: (engine: PrintEngine, adapters?: PrintAdapter[], fallbackToBrowser?: boolean) => Promise<PrintAdapter | null>;
export declare const executePrint: (template: PrintTemplate, options: PrintJobOptions, adapters?: PrintAdapter[]) => Promise<PrintJobResult>;
export declare const getDefaultPrintAdapters: () => PrintAdapter[];
