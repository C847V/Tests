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
        
        // Пробуем разные варианты путей, включая кодирование URI для не-ASCII
        const basePath = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
        const enc = (u) => {
            // Разбиваем путь и кодируем только сегменты (для японских символов)
            const [path, query] = u.split('?');
            const parts = path.split('/').map(p => encodeURIComponent(decodeURIComponent(p)));
            return parts.join('/') + (query ? '?' + query : '');
        };
        const possibleUrls = [
            url,
            enc(url),
            basePath + url,
            basePath + enc(url),
            basePath + url.replace('../', ''),
            basePath + enc(url.replace('../', '')),
            window.location.origin + '/' + url.replace('../', ''),
            window.location.origin + '/' + enc(url.replace('../', '')),
            window.location.origin + url.replace('..', ''),
            window.location.origin + enc(url.replace('..', ''))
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
    // Preload all assets that are used as CSS backgrounds in templates
    const [
        bird1DataUrl,
        bird2DataUrl,
        enpitsuUrl,
        cuteBgUrl,
        balloon1Url,
        balloon2Url,
        waveUrl,
        flowersUrl
    ] = await Promise.all([
        imageToDataURL('assets/templates_img/bird-01@2x.png'),
        imageToDataURL('assets/templates_img/bird-02@2x.png'),
        imageToDataURL('assets/templates_img/enpitsu.jpg'),
        imageToDataURL('assets/templates_img/examble-cute-bg-01.png'),
        imageToDataURL('assets/templates_img/balloon-01@2x.png'),
        imageToDataURL('assets/templates_img/balloon-02@2x.png'),
        imageToDataURL('assets/templates_img/examble-positive-bg-01.png'),
        imageToDataURL('assets/templates_img/examble-positive-bg-02.png')
    ]);

    const styleId = 'data-url-template-assets';
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) existingStyle.remove();

    const style = document.createElement('style');
    style.id = styleId;

    let cssContent = `
        #canvas, #canvas * {
            text-rendering: optimizeLegibility !important;
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
        }
    `;

    if (bird1DataUrl) {
        cssContent += `#positive-filled .positive-heading1-01::before { background-image: url('${bird1DataUrl}') !important; }`;
    }
    if (bird2DataUrl) {
        cssContent += `#positive-filled .positive-heading1-01::after { background-image: url('${bird2DataUrl}') !important; }`;
    }
    if (enpitsuUrl) {
        cssContent += `.standard-heading2-01 { background-image: url('${enpitsuUrl}') !important; }`;
    }
    if (cuteBgUrl) {
        cssContent += `#cute-filled .tpl-article { background-image: url('${cuteBgUrl}') !important; }`;
    }
    if (balloon1Url || balloon2Url) {
        const parts = [];
        if (balloon1Url) parts.push(`url('${balloon1Url}')`);
        if (balloon2Url) parts.push(`url('${balloon2Url}')`);
        if (parts.length) {
            cssContent += `.decoration-balloons { background-image: ${parts.join(', ')} !important; }`;
        }
    }
    if (waveUrl) {
        cssContent += `.decoration-wave { background-image: url('${waveUrl}') !important; }`;
    }
    if (flowersUrl) {
        cssContent += `.decoration-flowers { background-image: url('${flowersUrl}') !important; }`;
    }

    style.textContent = cssContent;
    document.head.appendChild(style);

    return function cleanup() {
        const styleToRemove = document.getElementById(styleId);
        if (styleToRemove) styleToRemove.remove();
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
 * Inline external SVG photo frames into <img src="data:"> to avoid CORS/encoding errors
 */
async function inlinePhotoFrames() {
    const imgs = Array.from(document.querySelectorAll('img.photo-frame-overlay'));
    if (imgs.length === 0) return () => {};

    const original = new Map();
    await Promise.all(imgs.map(async (img) => {
        original.set(img, { src: img.src, display: img.style.display });
        if (!img.src || img.src === window.location.href) {
            // No frame selected; ensure it stays hidden and skip
            img.style.display = 'none';
            return;
        }
        try {
            // Try to fetch as text to handle SVG and non-ASCII filenames
            const urlCandidates = [img.src];
            const decoded = decodeURIComponent(img.src);
            if (decoded !== img.src) urlCandidates.push(decoded);
            let svgText = null;
            for (const u of urlCandidates) {
                try {
                    const res = await fetch(u, { mode: 'cors' });
                    if (res.ok) { svgText = await res.text(); break; }
                } catch (e) { /* try next */ }
            }
            if (svgText) {
                const base64 = btoa(unescape(encodeURIComponent(svgText)));
                img.src = `data:image/svg+xml;base64,${base64}`;
            } else {
                // Fallback via canvas draw if image element can load
                await new Promise((resolve) => {
                    const tmp = new Image();
                    tmp.crossOrigin = 'anonymous';
                    tmp.onload = () => {
                        const c = document.createElement('canvas');
                        c.width = tmp.naturalWidth || tmp.width; c.height = tmp.naturalHeight || tmp.height;
                        c.getContext('2d').drawImage(tmp, 0, 0);
                        try { img.src = c.toDataURL('image/png'); } catch (_) {}
                        resolve();
                    };
                    tmp.onerror = resolve; // ignore
                    tmp.src = img.src;
                });
            }
        } catch (e) { /* ignore single frame errors */ }
    }));

    return function cleanup() {
        original.forEach((orig, node) => { node.src = orig.src; node.style.display = orig.display || ''; });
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
        // Метод 1b: Инлайним SVG-фреймы фотографий
        const cleanupFrames = await inlinePhotoFrames();
        
        // Метод 2 (резервный): Пытаемся создать Data URLs
        cleanupDataUrls = await createDataURLStyles();
        
        // Скрываем границы блоков на время экспорта
        document.body.classList.add('exporting');

        // Даем время на загрузку всех ресурсов
        await new Promise(resolve => setTimeout(resolve, 800));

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
                // Избегаем загрузки внешних SVG рамок напрямую: вставим их заранее
                return true;
            }
        });
        
        console.log('Экспорт завершен успешно');
        return dataUrl;
    } catch (error) {
        console.error('Ошибка при экспорте:', error);
        // Некоторым браузерам брошенные события попадают сюда как Event
        const message = (error && error.message) ? error.message : '未知のエラーが発生しました';
        alert(`エクスポート中にエラーが発生しました: ${message}`);
        return null;
    } finally {
        cleanupDataUrls();
        cleanupImages();
        if (typeof cleanupFrames === 'function') cleanupFrames();
        document.body.classList.remove('exporting');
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