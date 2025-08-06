// /utils/exportPP.js (Финальная версия: 100% редактируемый текст)

import { captureCanvasAsHighQualityImage } from './export.js';

async function waitForPptxLibrary(timeout = 3000) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
        if (typeof window.PptxGenJS !== 'undefined') {
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
}

function pxToInches(px) {
    return px / 96;
}

function rgbToHex(rgb) {
    if (!rgb || !rgb.startsWith('rgb')) return '000000';
    const match = rgb.match(/(\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return '000000';
    return [match[1], match[2], match[3]].map(x => {
        const hex = parseInt(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

/**
 * Создает PowerPoint презентацию гибридным методом на одном слайде.
 * @returns {Promise<PptxGenJS|null>}
 */
async function createPowerPointPresentation() {
    const isLibraryLoaded = await waitForPptxLibrary();
    if (!isLibraryLoaded) {
        alert('Ошибка: Библиотека для экспорта в PowerPoint не загрузилась.');
        return null;
    }

    const canvasElement = document.getElementById('canvas');
    if (!canvasElement) return null;

    // Находим ВСЕ элементы, которые могут содержать текст
    const textElements = Array.from(canvasElement.querySelectorAll('p, li, h1, h2, h3, h4, span, [contenteditable="true"]'));
    const originalColors = new Map();

    try {
        const pptx = new window.PptxGenJS();
        pptx.defineLayout({ name: 'A4_PORTRAIT', width: 8.27, height: 11.69 });
        pptx.layout = 'A4_PORTRAIT';
        const slide = pptx.addSlide();

        // --- ШАГ 1: Создаем снимок "подложки" (весь текст прозрачный) ---
        
        textElements.forEach(el => {
            if (el.innerText && el.innerText.trim() !== '') {
                originalColors.set(el, el.style.color);
                el.style.color = 'transparent';
            }
        });

        const backgroundDataUrl = await captureCanvasAsHighQualityImage();
        
        // Возвращаем цвета обратно
        textElements.forEach(el => {
            if (originalColors.has(el)) {
                el.style.color = originalColors.get(el);
            }
        });

        if (backgroundDataUrl) {
            slide.addImage({
                data: backgroundDataUrl,
                x: 0, y: 0, w: '100%', h: '100%'
            });
        }

        // --- ШАГ 2: Добавляем ВЕСЬ редактируемый текст поверх подложки ---

        // ИЗМЕНЕНИЕ: Собираем абсолютно все текстовые узлы
        const allTextNodes = [
            ...canvasElement.querySelectorAll('.content-block:not([data-type="image"])'),
            ...canvasElement.querySelectorAll('[class*="date"]'),
            ...canvasElement.querySelectorAll('[class*="learner-name"]'),
            ...canvasElement.querySelectorAll('h1'),
            ...canvasElement.querySelectorAll('.standard-subtitle-01') // Добавляем наш белый блок
        ];
        
        const uniqueTextElements = [...new Set(allTextNodes)];
        const canvasRect = canvasElement.getBoundingClientRect();

        for (const element of uniqueTextElements) {
            const text = element.innerText;
            if (!text || !text.trim()) continue;

            const rect = element.getBoundingClientRect();
            const computedStyle = window.getComputedStyle(element);

            const pptxX = pxToInches(rect.left - canvasRect.left);
            const pptxY = pxToInches(rect.top - canvasRect.top);
            const pptxW = pxToInches(rect.width);
            const pptxH = pxToInches(rect.height);

            const fontSize = Math.round(parseFloat(computedStyle.fontSize) * 0.75);
            const isBold = parseInt(computedStyle.fontWeight, 10) >= 700;
            const color = rgbToHex(computedStyle.color);
            const align = computedStyle.textAlign === 'start' ? 'left' : computedStyle.textAlign;
            const valign = (rect.height < parseFloat(computedStyle.fontSize) * 2) ? 'middle' : 'top';

            slide.addText(text, {
                x: pptxX, y: pptxY, w: pptxW, h: pptxH,
                fontSize: fontSize,
                bold: isBold,
                color: color,
                align: align,
                valign: valign,
                isTextBox: true,
                fill: { color: 'FFFFFF', transparency: 100 },
                fontFace: 'Meiryo',
                fit: 'shrink'
            });
        }

        return pptx;
    } catch (error) {
        console.error('Ошибка при создании PowerPoint:', error);
        alert(`Ошибка создания PowerPoint: ${error.message}`);
        return null;
    } finally {
        textElements.forEach(el => {
            if (originalColors.has(el)) {
                el.style.color = originalColors.get(el);
            }
        });
    }
}

/**
 * Инициализирует экспорт в PowerPoint.
 */
function initPowerPointExport() {
    const exportPptxBtn = document.getElementById('export-pptx');
    if (!exportPptxBtn) return;

    exportPptxBtn.addEventListener('click', async () => {
        const originalText = exportPptxBtn.textContent;
        exportPptxBtn.disabled = true;
        exportPptxBtn.textContent = 'Создание PPTX...';

        try {
            const pptx = await createPowerPointPresentation();
            if (!pptx) return;

            const fileName = `kumon-report-hybrid-${Date.now()}.pptx`;
            await pptx.writeFile({ fileName });
        } finally {
            exportPptxBtn.disabled = false;
            exportPptxBtn.textContent = originalText;
        }
    });
}

/**
 * Главная функция инициализации PowerPoint экспорта.
 */
export function initPowerPointExportManager() {
    initPowerPointExport();
}