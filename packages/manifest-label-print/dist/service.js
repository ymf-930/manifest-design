import { BrowserPrintAdapter } from './adapters/browser';
import { ClodopPrintAdapter } from './adapters/clodop';
const defaultAdapters = [new BrowserPrintAdapter(), new ClodopPrintAdapter()];
const getAdapterByEngine = (adapters, engine) => {
    return adapters.find((adapter) => adapter.engine === engine);
};
export const resolvePrintAdapter = async (engine, adapters = defaultAdapters) => {
    const target = getAdapterByEngine(adapters, engine);
    if (target && (await target.isAvailable())) {
        return target;
    }
    const browser = getAdapterByEngine(adapters, 'browser');
    if (browser && (await browser.isAvailable())) {
        return browser;
    }
    return null;
};
export const executePrint = async (template, options, adapters = defaultAdapters) => {
    const adapter = await resolvePrintAdapter(options.engine, adapters);
    if (!adapter) {
        return {
            success: false,
            message: 'No available print engine'
        };
    }
    return adapter.print(template, options);
};
export const getDefaultPrintAdapters = () => defaultAdapters;
