export class BrowserPrintAdapter {
    constructor() {
        this.engine = 'browser';
    }
    isAvailable() {
        return typeof window !== 'undefined' && typeof window.print === 'function';
    }
    async print(_template, options) {
        if (!this.isAvailable()) {
            return {
                success: false,
                message: 'Browser print is unavailable'
            };
        }
        try {
            const copies = Math.max(1, options.copies || 1);
            for (let i = 0; i < copies; i++) {
                window.print();
            }
            return {
                success: true
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Browser print failed',
                error
            };
        }
    }
}
