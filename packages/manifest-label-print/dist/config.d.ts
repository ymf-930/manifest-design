import type { PrintEngine, PrintMode } from './types.js';
export declare const getStoredPrintEngine: () => PrintEngine | null;
export declare const getPreferredPrintEngine: () => PrintEngine;
export declare const setPreferredPrintEngine: (engine: PrintEngine) => void;
export declare const getStoredPrintMode: () => PrintMode | null;
export declare const getPreferredPrintMode: () => PrintMode;
export declare const setPreferredPrintMode: (mode: PrintMode) => void;
