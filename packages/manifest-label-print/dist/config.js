const PRINT_ENGINE_STORAGE_KEY = 'manifest-print-engine';
const PRINT_MODE_STORAGE_KEY = 'manifest-print-mode';
const LEGACY_ENGINE_STORAGE_KEYS = ['print_engine', 'label_print_engine'];
const LEGACY_MODE_STORAGE_KEYS = ['print_mode', 'label_print_mode'];
const isPrintEngine = (value) => {
    return value === 'browser' || value === 'clodop';
};
const isPrintMode = (value) => {
    return value === 'image' || value === 'native';
};
const readStorageValue = (key) => {
    if (typeof window === 'undefined') {
        return null;
    }
    try {
        return window.localStorage.getItem(key);
    }
    catch (_error) {
        return null;
    }
};
const writeStorageValue = (key, value) => {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        window.localStorage.setItem(key, value);
    }
    catch (_error) {
        // Ignore localStorage unavailable scenarios.
    }
};
export const getStoredPrintEngine = () => {
    const primary = readStorageValue(PRINT_ENGINE_STORAGE_KEY);
    if (isPrintEngine(primary)) {
        return primary;
    }
    for (const key of LEGACY_ENGINE_STORAGE_KEYS) {
        const legacyValue = readStorageValue(key);
        if (isPrintEngine(legacyValue)) {
            writeStorageValue(PRINT_ENGINE_STORAGE_KEY, legacyValue);
            return legacyValue;
        }
    }
    return null;
};
export const getPreferredPrintEngine = () => {
    return getStoredPrintEngine() || 'browser';
};
export const setPreferredPrintEngine = (engine) => {
    writeStorageValue(PRINT_ENGINE_STORAGE_KEY, engine);
};
export const getStoredPrintMode = () => {
    const primary = readStorageValue(PRINT_MODE_STORAGE_KEY);
    if (isPrintMode(primary)) {
        return primary;
    }
    for (const key of LEGACY_MODE_STORAGE_KEYS) {
        const legacyValue = readStorageValue(key);
        if (isPrintMode(legacyValue)) {
            writeStorageValue(PRINT_MODE_STORAGE_KEY, legacyValue);
            return legacyValue;
        }
    }
    return null;
};
export const getPreferredPrintMode = () => {
    return getStoredPrintMode() || 'image';
};
export const setPreferredPrintMode = (mode) => {
    writeStorageValue(PRINT_MODE_STORAGE_KEY, mode);
};
