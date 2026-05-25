import { capturePrintTarget } from '../capture.js';
const createPrintFrame = () => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    return iframe;
};
const cleanupPrintFrame = (iframe) => {
    window.setTimeout(() => {
        iframe.remove();
    }, 1000);
};
const printImage = async (dataUrl, width, height, copies) => {
    const iframe = createPrintFrame();
    const doc = iframe.contentDocument;
    if (!doc) {
        iframe.remove();
        throw new Error('Print frame is unavailable');
    }
    doc.open();
    doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print</title>
        <style>
          @page { margin: 0; }
          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
          }
          body {
            display: flex;
            align-items: center;
            justify-content: center;
          }
          img {
            display: block;
            width: ${width};
            height: ${height};
            object-fit: contain;
          }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" alt="print-target" />
      </body>
    </html>
  `);
    doc.close();
    await new Promise((resolve) => {
        const image = doc.querySelector('img');
        if (!image) {
            resolve();
            return;
        }
        image.addEventListener('load', () => resolve(), { once: true });
        image.addEventListener('error', () => resolve(), { once: true });
    });
    const frameWindow = iframe.contentWindow;
    if (!frameWindow) {
        iframe.remove();
        throw new Error('Print frame window is unavailable');
    }
    for (let i = 0; i < copies; i++) {
        frameWindow.focus();
        frameWindow.print();
    }
    cleanupPrintFrame(iframe);
};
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
        if (!options.target) {
            return {
                success: false,
                message: 'Print target is missing'
            };
        }
        try {
            const dataUrl = await capturePrintTarget(options.target);
            const copies = Math.max(1, options.copies || 1);
            const unit = _template.canvasConfig.unit || 'mm';
            const width = `${_template.canvasConfig.width}${unit}`;
            const height = `${_template.canvasConfig.height}${unit}`;
            await printImage(dataUrl, width, height, copies);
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
