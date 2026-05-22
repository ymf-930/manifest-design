const getLodopInstance = () => {
    if (typeof window === 'undefined') {
        return null;
    }
    const lodopWindow = window;
    if (typeof lodopWindow.getLodop === 'function') {
        return lodopWindow.getLodop() || null;
    }
    if (typeof lodopWindow.getCLodop === 'function') {
        return lodopWindow.getCLodop() || null;
    }
    if (lodopWindow.CLODOP) {
        return lodopWindow.CLODOP;
    }
    return null;
};
export class ClodopPrintAdapter {
    constructor() {
        this.engine = 'clodop';
    }
    isAvailable() {
        return getLodopInstance() !== null;
    }
    async print(template, options) {
        const lodop = getLodopInstance();
        if (!lodop) {
            return {
                success: false,
                message: 'CLodop is unavailable'
            };
        }
        try {
            lodop.PRINT_INIT(`manifest-label-print-${Date.now()}`);
            if (lodop.SET_PRINT_PAGESIZE) {
                const width = `${template.canvasConfig.width}${template.canvasConfig.unit || 'mm'}`;
                const height = `${template.canvasConfig.height}${template.canvasConfig.unit || 'mm'}`;
                lodop.SET_PRINT_PAGESIZE(1, width, height, '');
            }
            if (options.printerName && lodop.SET_PRINTER_INDEXA) {
                lodop.SET_PRINTER_INDEXA(options.printerName);
            }
            if (options.preview && lodop.PREVIEW) {
                lodop.PREVIEW();
            }
            else if (lodop.PRINT) {
                lodop.PRINT();
            }
            return {
                success: true
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'CLodop print failed',
                error
            };
        }
    }
}
