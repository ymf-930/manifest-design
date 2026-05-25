import { capturePrintTarget } from '../capture.js';
const getLodopInstance = () => {
    if (typeof window === 'undefined') {
        return null;
    }
    const lodopWindow = window;
    if (lodopWindow.CLODOP) {
        return lodopWindow.CLODOP;
    }
    if (typeof lodopWindow.getCLodop === 'function') {
        try {
            return lodopWindow.getCLodop() || null;
        }
        catch (_error) {
            return null;
        }
    }
    return null;
};
const mmToClodop01mm = (value) => {
    return Math.round(value * 10);
};
const mmToPoints = (value) => {
    return Math.max(1, Math.round(value * 2.83465));
};
const toNumber = (value, fallback = 0) => {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
};
const toStringValue = (value, fallback = '') => {
    return typeof value === 'string' ? value : fallback;
};
const normalizeBarcodeType = (value) => {
    const raw = toStringValue(value, '').trim();
    if (!raw) {
        return '128Auto';
    }
    if (raw.toLowerCase() === 'code128') {
        return '128Auto';
    }
    return raw;
};
const isVisible = (component) => {
    return component.visible !== false;
};
const supportsNativeMode = (template) => {
    return template.components.every((component) => {
        const type = component.type || '';
        const rotation = toNumber(component.rotation, 0);
        const opacity = toNumber(component.opacity, 1);
        if (!isVisible(component) || rotation !== 0 || opacity !== 1) {
            return false;
        }
        switch (type) {
            case 'text':
            case 'barcode':
            case 'qrcode':
            case 'horizontal-line':
            case 'vertical-line':
            case 'rectangle':
                return true;
            case 'image':
                return typeof component.src === 'string' && component.src.length > 0;
            default:
                return false;
        }
    });
};
const setupPageSize = (lodop, template) => {
    const pageWidth = mmToClodop01mm(template.canvasConfig.width);
    const pageHeight = mmToClodop01mm(template.canvasConfig.height);
    if (lodop.SET_PRINT_PAGESIZE) {
        lodop.SET_PRINT_PAGESIZE(1, pageWidth, pageHeight, '');
    }
    if (lodop.SET_PRINT_STYLEA) {
        lodop.SET_PRINT_STYLEA(0, 'PageWidth', pageWidth);
        lodop.SET_PRINT_STYLEA(0, 'PageHeight', pageHeight);
    }
    return { pageWidth, pageHeight };
};
const executePrintTask = (lodop, options) => {
    if (options.preview && lodop.PREVIEW) {
        lodop.PREVIEW();
    }
    else if (lodop.PRINT) {
        lodop.PRINT();
    }
};
const applyTextStyles = (lodop, itemIndex, component) => {
    if (!lodop.SET_PRINT_STYLEA) {
        return;
    }
    lodop.SET_PRINT_STYLEA(itemIndex, 'FontSize', mmToPoints(toNumber(component.fontSize, 3)));
    const fontFamily = toStringValue(component.fontFamily);
    if (fontFamily) {
        lodop.SET_PRINT_STYLEA(itemIndex, 'FontName', fontFamily);
    }
    const color = toStringValue(component.color);
    if (color) {
        lodop.SET_PRINT_STYLEA(itemIndex, 'FontColor', color);
    }
    const fontWeight = toStringValue(component.fontWeight);
    if (fontWeight.toLowerCase() === 'bold') {
        lodop.SET_PRINT_STYLEA(itemIndex, 'Bold', 1);
    }
    const textAlign = toStringValue(component.textAlign, 'left');
    const alignMap = {
        left: 1,
        center: 2,
        right: 3
    };
    lodop.SET_PRINT_STYLEA(itemIndex, 'Alignment', alignMap[textAlign] || 1);
};
const renderNativeComponent = (lodop, component, itemIndex) => {
    const type = component.type || '';
    const top = mmToClodop01mm(toNumber(component.y));
    const left = mmToClodop01mm(toNumber(component.x));
    const width = mmToClodop01mm(toNumber(component.width));
    const height = mmToClodop01mm(toNumber(component.height));
    switch (type) {
        case 'text': {
            lodop.ADD_PRINT_TEXT?.(top, left, width, height, toStringValue(component.content));
            applyTextStyles(lodop, itemIndex, component);
            return;
        }
        case 'barcode': {
            lodop.ADD_PRINT_BARCODE?.(top, left, width, height, normalizeBarcodeType(component.format), toStringValue(component.content));
            if (lodop.SET_PRINT_STYLEA && component.displayValue === false) {
                lodop.SET_PRINT_STYLEA(itemIndex, 'ShowBarText', 0);
            }
            return;
        }
        case 'qrcode': {
            lodop.ADD_PRINT_BARCODE?.(top, left, width, height, 'QRCode', toStringValue(component.content));
            if (lodop.SET_PRINT_STYLEA) {
                const errorLevel = toStringValue(component.errorCorrectionLevel, 'M');
                lodop.SET_PRINT_STYLEA(itemIndex, 'QRCodeErrorLevel', errorLevel);
            }
            return;
        }
        case 'horizontal-line': {
            const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)));
            lodop.ADD_PRINT_LINE?.(top, left, top, left + width, strokeWidth, 0);
            return;
        }
        case 'vertical-line': {
            const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)));
            lodop.ADD_PRINT_LINE?.(top, left, top + height, left, strokeWidth, 0);
            return;
        }
        case 'rectangle': {
            const strokeWidth = Math.max(1, mmToClodop01mm(toNumber(component.strokeWidth, 0.2)));
            lodop.ADD_PRINT_RECT?.(top, left, width, height, strokeWidth, 0);
            return;
        }
        case 'image': {
            lodop.ADD_PRINT_IMAGE?.(top, left, width, height, toStringValue(component.src));
            if (lodop.SET_PRINT_STYLEA) {
                lodop.SET_PRINT_STYLEA(itemIndex, 'Stretch', 2);
            }
            return;
        }
    }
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
            const mode = options.mode || 'image';
            const canUseNativeMode = mode === 'native' && supportsNativeMode(template);
            lodop.PRINT_INIT(`manifest-label-print-${Date.now()}`);
            setupPageSize(lodop, template);
            if (options.printerName && lodop.SET_PRINTER_INDEXA) {
                lodop.SET_PRINTER_INDEXA(options.printerName);
            }
            if (canUseNativeMode) {
                let itemIndex = 1;
                for (const component of template.components) {
                    if (!isVisible(component)) {
                        continue;
                    }
                    renderNativeComponent(lodop, component, itemIndex);
                    itemIndex += 1;
                }
                executePrintTask(lodop, options);
                return {
                    success: true,
                    message: 'Printed with CLodop native mode'
                };
            }
            if (!options.target) {
                return {
                    success: false,
                    message: 'Print target is missing'
                };
            }
            if (!lodop.ADD_PRINT_IMAGE) {
                return {
                    success: false,
                    message: 'CLodop image printing is unavailable'
                };
            }
            const dataUrl = await capturePrintTarget(options.target);
            const pageWidth = mmToClodop01mm(template.canvasConfig.width);
            const pageHeight = mmToClodop01mm(template.canvasConfig.height);
            lodop.ADD_PRINT_IMAGE(0, 0, pageWidth, pageHeight, dataUrl);
            if (lodop.SET_PRINT_STYLEA) {
                lodop.SET_PRINT_STYLEA(1, 'Stretch', 2);
            }
            executePrintTask(lodop, options);
            return {
                success: true,
                message: mode === 'native'
                    ? 'Native mode fallback to image mode'
                    : 'Printed with CLodop image mode'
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
