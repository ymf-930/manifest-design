import { BrowserPrintAdapter } from './adapters/browser.js';
import { ClodopPrintAdapter } from './adapters/clodop.js';
const defaultAdapters = [new BrowserPrintAdapter(), new ClodopPrintAdapter()];
const getAdapterByEngine = (adapters, engine) => {
    return adapters.find((adapter) => adapter.engine === engine);
};
export const resolvePrintAdapter = async (engine, adapters = defaultAdapters, fallbackToBrowser = true) => {
    const target = getAdapterByEngine(adapters, engine);
    if (target && (await target.isAvailable())) {
        return target;
    }
    if (!fallbackToBrowser || engine === 'clodop') {
        return null;
    }
    const browser = getAdapterByEngine(adapters, 'browser');
    if (browser && (await browser.isAvailable())) {
        return browser;
    }
    return null;
};
export const executePrint = async (template, options, adapters = defaultAdapters) => {
    const adapter = await resolvePrintAdapter(options.engine, adapters, options.fallbackToBrowser ?? options.engine === 'browser');
    if (!adapter) {
        return {
            success: false,
            message: `${options.engine} print engine is unavailable`
        };
    }
    return adapter.print(template, options);
};
export const getDefaultPrintAdapters = () => defaultAdapters;
