export type ClodopDiagnosticCode = 'ready' | 'helper_script_load_failed' | 'helper_not_injected' | 'helper_loading_timeout' | 'clodop_instance_unavailable';
export interface ClodopDiagnostics {
    ready: boolean;
    code: ClodopDiagnosticCode;
    message: string;
    helperInjected: boolean;
    helperUrl: string | null;
    jsState: string | null;
    hasGetCLodop: boolean;
    hasCLODOP: boolean;
    instanceAvailable: boolean;
}
export interface ClodopSetupOptions {
    /** LodopFuncs.js URL, e.g. `/LodopFuncs.js`. Omit to only detect an already-loaded runtime. */
    scriptUrl?: string;
    timeoutMs?: number;
    scriptId?: string;
}
export declare const isClodopRuntimeReady: () => boolean;
export declare const ensureClodopReady: (options?: ClodopSetupOptions | number) => Promise<ClodopDiagnostics>;
export declare const ensureClodopHelperLoaded: (options?: ClodopSetupOptions | number) => Promise<boolean>;
export declare const formatClodopDiagnostics: (diagnostics: ClodopDiagnostics) => string;
