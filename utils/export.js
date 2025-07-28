// /utils/export.js

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---

function makeImageUrlsAbsolute(element) {
    element.querySelectorAll('img').forEach(img => {
        img.setAttribute('src', img.src);
    });
    element.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        const bgImage = style.backgroundImage;
        if (bgImage && bgImage.startsWith('url("') && !bgImage.startsWith('url("data:')) {
            if (el.style.backgroundImage !== bgImage) {
                el.style.backgroundImage = bgImage;
            }
        }
    });
}

function applyExportFixes(clone) {
    clone.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    clone.querySelectorAll('.resize-handle, .delete-btn').forEach(el => el.style.display = 'none');
    
    // ИЗМЕНЕНИЕ: Явно делаем фон у блоков с картинками прозрачным, чтобы убрать серый фон
    clone.querySelectorAll('[style*="background-image"]').forEach(el => {
        el.style.backgroundColor = 'transparent';
    });
}

async function performPreparation(callback) {
    const canvas = document.getElementById('canvas');
    if (!canvas) {
        console.error("Canvas element not found!");
        return;
    }

    const clone = canvas.cloneNode(true);
    makeImageUrlsAbsolute(clone);
    applyExportFixes(clone);

    // ИЗМЕНЕНИЕ: Добавляем "хак" для вертикального центрирования текста в Standard
    clone.querySelectorAll('.standard-heading1-01, .standard-heading2-01, .standard-date-badge-01').forEach(el => {
        // Эти значения подобраны экспериментально. Можете их изменить, если нужно.
        el.style.paddingTop = '5px'; 
        el.style.paddingBottom = '5px';
    });
    
    clone.style.backgroundColor = '#ffffff';
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0px';
    
    const originalRect = canvas.getBoundingClientRect();
    clone.style.width = `${originalRect.width}px`;
    clone.style.height = `${originalRect.height}px`;
    
    document.body.appendChild(clone);

    try {
        await document.fonts.ready;
        await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
        console.warn("Font loading check failed, continuing anyway.", error);
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    try {
        await callback(clone);
    } catch (error) {
        console.error("Error during export:", error);
        alert("An error occurred during export. See console for details.");
    } finally {
        document.body.removeChild(clone);
    }
}


// --- ФУНКЦИИ ЭКСПОРТА ---

function exportToPng() {
    performPreparation(async (clone) => {
        const canvasElement = await html2canvas(clone, {
            useCORS: true,
            scale: 3, // Максимальное качество
        });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

function exportToPdf() {
    performPreparation(async (clone) => {
        const canvasElement = await html2canvas(clone, {
            useCORS: true,
            scale: 3, // Максимальное качество
        });
        const imgData = canvasElement.toDataURL('image/png');

        const { jsPDF } = window.jspdf;
        
        const canvasWidth = clone.offsetWidth;
        const canvasHeight = clone.offsetHeight;

        const pdf = new jsPDF({
            orientation: canvasWidth > canvasHeight ? 'l' : 'p',
            unit: 'px',
            format: [canvasWidth, canvasHeight]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvasWidth, canvasHeight, undefined, 'NONE');
        pdf.save('document.pdf');
    });
}

function exportToWord() {
    performPreparation(async (clone) => {
        const imagePromises = [];
        clone.querySelectorAll('*').forEach(el => {
            const style = window.getComputedStyle(el);
            const bgImage = style.backgroundImage;
            if (bgImage && bgImage !== 'none' && !bgImage.startsWith('url("data:')) {
                const urlMatch = bgImage.match(/url\("?(.+?)"?\)/);
                if (urlMatch && urlMatch[1]) {
                    const url = urlMatch[1];
                    const promise = getImageDataUrlForWord(url).then(imgInfo => {
                        el.style.backgroundImage = `url(${imgInfo.dataUrl})`;
                    });
                    imagePromises.push(promise);
                }
            }
        });
        await Promise.all(imagePromises);

        const header = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Export HTML to Word</title></head>
            <body>
        `;
        const footer = "</body></html>";

        let styles = '';
        for (const sheet of document.styleSheets) {
            try {
                const rules = sheet.cssRules || sheet.rules;
                for (const rule of rules) {
                    styles += rule.cssText;
                }
            } catch (e) {
                console.warn("Could not read stylesheet for Word export:", e);
            }
        }

        const fullHtml = header + '<style>' + styles + '</style>' + clone.innerHTML + footer;

        const blob = new Blob(['\ufeff', fullHtml], {
            type: 'application/msword'
        });
        
        saveAs(blob, 'document.doc');
    });
}

function getImageDataUrlForWord(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            resolve({
                dataUrl: canvas.toDataURL('image/png'),
            });
        };
        img.onerror = (e) => reject(new Error(`Failed to load image: ${url}`));
        img.src = url;
    });
}


// --- ИНИЦИАЛИЗАЦИЯ ---

export function initExportManager() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;
    sidebar.addEventListener('click', (e) => {
        const target = e.target.closest('.sidebar-btn');
        if (!target) return;
        switch (target.id) {
            case 'export-png': 
                exportToPng(); 
                break;
            case 'export-pdf': 
                exportToPdf(); 
                break;
            case 'export-word':
                exportToWord();
                break;
        }
    });
}