import type { PrintEngine } from './types';
export declare const getStoredPrintEngine: () => PrintEngine | null;
export declare const getPreferredPrintEngine: () => PrintEngine;
export declare const setPreferredPrintEngine: (engine: PrintEngine) => void;
