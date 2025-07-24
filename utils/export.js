// /utils/export.js

/**
 * Преобразует все относительные URL изображений в абсолютные.
 */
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

/**
 * Основная функция экспорта.
 */
async function performExport(exportFunction) {
    const canvas = document.getElementById('canvas');
    if (!canvas) {
        console.error("Canvas element not found!");
        return;
    }

    const clone = canvas.cloneNode(true);
    makeImageUrlsAbsolute(clone);

    clone.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    clone.querySelectorAll('.resize-handle, .delete-btn, .image-toolbar').forEach(el => el.style.display = 'none');
    
    clone.style.backgroundColor = '#ffffff';
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0px';
    
    // Задаем клону точные размеры оригинала, чтобы избежать ошибок компоновки
    const originalRect = canvas.getBoundingClientRect();
    clone.style.width = `${originalRect.width}px`;
    clone.style.height = `${originalRect.height}px`;
    
    document.body.appendChild(clone);

    await new Promise(resolve => setTimeout(resolve, 50));

    try {
        await exportFunction(clone);
    } catch (error) {
        console.error("Error during export:", error);
        alert("An error occurred during export. See console for details.");
    } finally {
        document.body.removeChild(clone);
    }
}

// --- Функции-обертки для кнопок ---

function exportToPng() {
    performExport(async (clone) => {
        const canvasElement = await html2canvas(clone, {
            useCORS: true,
            scale: 2,
            // --- ФИНАЛЬНЫЕ ОПЦИИ ДЛЯ ТОЧНОСТИ ---
            width: clone.scrollWidth,      // Используем полную ширину контента
            height: clone.scrollHeight,    // Используем полную высоту контента
            windowWidth: clone.scrollWidth,
            windowHeight: clone.scrollHeight,
            scrollX: 0,                    // Начинаем рендеринг с самого начала
            scrollY: 0,                    // Начинаем рендеринг с самого верха
            letterRendering: true
        });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

function exportToPdf() {
    performExport(async (clone) => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
        
        pdf.setFont('NotoSansJP', 'normal');
        
        const canvasElement = await html2canvas(clone, {
            useCORS: true,
            scale: 2,
            // --- ФИНАЛЬНЫЕ ОПЦИИ ДЛЯ ТОЧНОСТИ ---
            width: clone.scrollWidth,
            height: clone.scrollHeight,
            windowWidth: clone.scrollWidth,
            windowHeight: clone.scrollHeight,
            scrollX: 0,
            scrollY: 0,
            letterRendering: true
        });

        const imgData = canvasElement.toDataURL('image/jpeg', 0.95);
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgProps = pdf.getImageProperties(imgData);
        const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, imgHeight);
        pdf.save('document.pdf');
    });
}

// Функции для Excel и Word остаются без изменений
function exportToExcel() { /* ... ваш код ... */ }
function exportToWord() { /* ... ваш код ... */ }

export function initExportManager() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;
    sidebar.addEventListener('click', (e) => {
        const target = e.target.closest('.sidebar-btn');
        if (!target) return;
        switch (target.id) {
            case 'export-png': exportToPng(); break;
            case 'export-pdf': exportToPdf(); break;
            case 'export-excel': exportToExcel(); break;
            case 'export-word': exportToWord(); break;
        }
    });
}