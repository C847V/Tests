// /utils/export.js - Комплексное решение проблемы с background-image

/**
 * Ждет полной загрузки библиотеки html-to-image.
 */
async function waitForLibrary(timeout = 5000) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
        if (typeof window.htmlToImage !== 'undefined') {
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
}

/**
 * Конвертирует изображение в Data URL
 */
async function imageToDataURL(url) {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        
        img.onerror = function() {
            console.error('Не удалось загрузить изображение:', url);
            resolve(''); // Возвращаем пустую строку при ошибке
        };
        
        // Пробуем разные варианты путей
        const basePath = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
        const possibleUrls = [
            url,
            basePath + url,
            basePath + url.replace('../', ''),
            window.location.origin + '/' + url.replace('../', ''),
            window.location.origin + url.replace('..', '')
        ];
        
        let currentUrlIndex = 0;
        
        const tryNextUrl = () => {
            if (currentUrlIndex < possibleUrls.length) {
                img.src = possibleUrls[currentUrlIndex];
                currentUrlIndex++;
            } else {
                resolve(''); // Не удалось загрузить ни один вариант
            }
        };
        
        img.onerror = tryNextUrl;
        tryNextUrl(); // Начинаем с первого URL
    });
}

/**
 * Заменяет CSS background-image на Data URLs
 */
async function createDataURLStyles() {
    const bird1DataUrl = await imageToDataURL('assets/templates_img/bird-01@2x.png');
    const bird2DataUrl = await imageToDataURL('assets/templates_img/bird-02@2x.png');
    
    console.log('Bird 1 loaded:', bird1DataUrl ? 'Success' : 'Failed');
    console.log('Bird 2 loaded:', bird2DataUrl ? 'Success' : 'Failed');
    
    const styleId = 'data-url-birds-style';
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) {
        existingStyle.remove();
    }

    const style = document.createElement('style');
    style.id = styleId;
    
    let cssContent = `
        #canvas * {
            text-rendering: optimizeLegibility !important;
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
        }
    `;
    
    // Добавляем стили с Data URLs, если изображения загрузились
    if (bird1DataUrl) {
        cssContent += `
            #positive-filled .positive-heading1-01::before {
                background-image: url('${bird1DataUrl}') !important;
            }
        `;
    }
    
    if (bird2DataUrl) {
        cssContent += `
            #positive-filled .positive-heading1-01::after {
                background-image: url('${bird2DataUrl}') !important;
            }
        `;
    }
    
    style.textContent = cssContent;
    document.head.appendChild(style);
    
    return function cleanup() {
        const styleToRemove = document.getElementById(styleId);
        if (styleToRemove) {
            styleToRemove.remove();
        }
    };
}

/**
 * Альтернативный метод: заменяем псевдоэлементы на настоящие img
 */
async function replacePseudoElementsWithImages() {
    const heading = document.querySelector('#positive-filled .positive-heading1-01');
    if (!heading) return () => {};

    // Убираем существующие птички, если они есть
    const existingBirds = heading.querySelectorAll('.export-bird');
    existingBirds.forEach(bird => bird.remove());

    // Создаем контейнер для птичек
    const birdsContainer = document.createElement('div');
    birdsContainer.className = 'export-birds-container';
    birdsContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        z-index: 1;
    `;

    // Создаем левую птичку
    const birdLeft = document.createElement('img');
    birdLeft.className = 'export-bird export-bird-left';
    birdLeft.style.cssText = `
        position: absolute;
        top: 50%;
        left: 25px;
        transform: translateY(-50%);
        width: 40px;
        height: 24px;
        pointer-events: none;
    `;

    // Создаем правую птичку
    const birdRight = document.createElement('img');
    birdRight.className = 'export-bird export-bird-right';
    birdRight.style.cssText = `
        position: absolute;
        top: 50%;
        right: 25px;
        transform: translateY(-50%);
        width: 35px;
        height: 33px;
        pointer-events: none;
    `;

    // Пытаемся загрузить изображения
    const basePath = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
    const possiblePaths = [
        'assets/templates_img/',
        basePath + 'assets/templates_img/',
        '../assets/templates_img/',
        './assets/templates_img/'
    ];

    let bird1Loaded = false;
    let bird2Loaded = false;

    for (const path of possiblePaths) {
        if (!bird1Loaded) {
            try {
                birdLeft.src = path + 'bird-01@2x.png';
                await new Promise((resolve) => {
                    birdLeft.onload = () => { bird1Loaded = true; resolve(); };
                    birdLeft.onerror = () => resolve();
                    setTimeout(resolve, 500); // Таймаут на загрузку
                });
            } catch (e) {}
        }

        if (!bird2Loaded) {
            try {
                birdRight.src = path + 'bird-02@2x.png';
                await new Promise((resolve) => {
                    birdRight.onload = () => { bird2Loaded = true; resolve(); };
                    birdRight.onerror = () => resolve();
                    setTimeout(resolve, 500); // Таймаут на загрузку
                });
            } catch (e) {}
        }

        if (bird1Loaded && bird2Loaded) break;
    }

    console.log('Birds loaded - Left:', bird1Loaded, 'Right:', bird2Loaded);

    // Добавляем только те птички, которые загрузились
    if (bird1Loaded) birdsContainer.appendChild(birdLeft);
    if (bird2Loaded) birdsContainer.appendChild(birdRight);

    // Добавляем контейнер в заголовок
    heading.style.position = 'relative'; // Убеждаемся, что позиционирование работает
    heading.appendChild(birdsContainer);

    // Скрываем оригинальные псевдоэлементы
    const hideStyle = document.createElement('style');
    hideStyle.id = 'hide-pseudo-birds';
    hideStyle.textContent = `
        #positive-filled .positive-heading1-01::before,
        #positive-filled .positive-heading1-01::after {
            display: none !important;
        }
    `;
    document.head.appendChild(hideStyle);

    return function cleanup() {
        if (birdsContainer.parentNode) {
            birdsContainer.parentNode.removeChild(birdsContainer);
        }
        const hideStyleEl = document.getElementById('hide-pseudo-birds');
        if (hideStyleEl) hideStyleEl.remove();
    };
}

/**
 * Главная функция экспорта с несколькими попытками
 */
async function captureCanvasAsHighQualityImage() {
    const isLibraryLoaded = await waitForLibrary(3000);
    if (!isLibraryLoaded) {
        console.error('Библиотека html-to-image не загружена!');
        alert('Ошибка: Библиотека для экспорта не загрузилась. Пожалуйста, проверьте ваше интернет-соединение и обновите страницу.');
        return null;
    }

    const canvasElement = document.getElementById('canvas');
    const selectedBlock = canvasElement.querySelector('.content-block.selected');
    let cleanupDataUrls = () => {};
    let cleanupImages = () => {};

    if (selectedBlock) {
        selectedBlock.classList.remove('selected');
    }

    try {
        console.log('Начинаем экспорт с методом замены изображений...');
        
        // Метод 1: Заменяем псевдоэлементы на настоящие изображения
        cleanupImages = await replacePseudoElementsWithImages();
        
        // Метод 2 (резервный): Пытаемся создать Data URLs
        cleanupDataUrls = await createDataURLStyles();
        
        // Даем время на загрузку всех ресурсов
        await new Promise(resolve => setTimeout(resolve, 1000));

        const dataUrl = await window.htmlToImage.toPng(canvasElement, {
            quality: 1.0,
            pixelRatio: 3,
            backgroundColor: '#ffffff',
            cacheBust: true,
            useCORS: true,
            allowTaint: true,
            filter: (node) => {
                // Исключаем скрытые элементы и скрипты
                if (node.style && node.style.display === 'none') return false;
                if (node.tagName === 'SCRIPT') return false;
                return true;
            }
        });
        
        console.log('Экспорт завершен успешно');
        return dataUrl;
    } catch (error) {
        console.error('Ошибка при экспорте:', error);
        alert(`Ошибка экспорта: ${error.message}`);
        return null;
    } finally {
        cleanupDataUrls();
        cleanupImages();
        if (selectedBlock) {
            selectedBlock.classList.add('selected');
        }
    }
}

/**
 * Инициализирует экспорт в PNG
 */
function initPngExport() {
    const exportPngBtn = document.getElementById('export-png');
    if (!exportPngBtn) return;

    exportPngBtn.addEventListener('click', async () => {
        const originalText = exportPngBtn.textContent;
        exportPngBtn.disabled = true;
        exportPngBtn.textContent = 'Сохранение...';

        try {
            const imageDataUrl = await captureCanvasAsHighQualityImage();
            if (!imageDataUrl) return;

            const link = document.createElement('a');
            link.href = imageDataUrl;
            link.download = `document-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } finally {
            exportPngBtn.disabled = false;
            exportPngBtn.textContent = originalText;
        }
    });
}

/**
 * Инициализирует экспорт в PDF
 */
function initPdfExport() {
    const exportPdfBtn = document.getElementById('export-pdf');
    if (!exportPdfBtn) return;

    exportPdfBtn.addEventListener('click', async () => {
        const originalText = exportPdfBtn.textContent;
        exportPdfBtn.disabled = true;
        exportPdfBtn.textContent = 'Создание PDF...';

        try {
            const imageDataUrl = await captureCanvasAsHighQualityImage();
            if (!imageDataUrl) return;

            if (typeof jspdf === 'undefined') {
                alert('Библиотека jsPDF не загружена.');
                return;
            }

            const pdf = new jspdf.jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: 'a4'
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imageDataUrl, 'PNG', 0, 0, pageWidth, pageHeight);
            pdf.save(`document-${Date.now()}.pdf`);
        } finally {
            exportPdfBtn.disabled = false;
            exportPdfBtn.textContent = originalText;
        }
    });
}

/**
 * Главная функция инициализации
 */
export function initExportManager() {
    initPngExport();
    initPdfExport();
}
export { captureCanvasAsHighQualityImage };