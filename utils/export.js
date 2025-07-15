/**
 * Подготавливает холст к экспорту и выполняет экспорт.
 * @param {HTMLElement} canvas - Элемент холста.
 * @param {Function} exportFunction - Функция, выполняющая сам экспорт (PNG или PDF).
 */
async function performExport(canvas, exportFunction) {
    const editorContainer = document.querySelector('.editor-container');
    
    // 1. Снимаем выделение со всех блоков
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });

    // 2. Включаем режим экспорта (скрывает служебные элементы через CSS)
    editorContainer.classList.add('export-mode');

    // Даем браузеру время на перерисовку DOM перед созданием скриншота
    await new Promise(resolve => setTimeout(resolve, 100)); 

    try {
        // 3. Выполняем экспорт
        await exportFunction();
    } catch (error) {
        console.error("Ошибка при экспорте:", error);
        alert("Произошла ошибка при экспорте. Подробности в консоли.");
    } finally {
        // 4. Возвращаем редактор в обычный режим
        editorContainer.classList.remove('export-mode');
    }
}

/**
 * Экспортирует холст в изображение PNG.
 * @param {HTMLElement} canvas - Элемент холста.
 */
function exportToPng(canvas) {
    performExport(canvas, async () => {
        const canvasElement = await html2canvas(canvas, { 
            useCORS: true, // Для корректной обработки внешних изображений
            scale: 2       // Увеличиваем разрешение для лучшего качества
        });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

/**
 * Экспортирует холст в документ PDF.
 * @param {HTMLElement} canvas - Элемент холста.
 */
function exportToPdf(canvas) {
    performExport(canvas, async () => {
        const { jsPDF } = window.jspdf;
        // A4: 210mm x 297mm
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        const canvasElement = await html2canvas(canvas, { useCORS: true, scale: 2 });
        const imgData = canvasElement.toDataURL('image/jpeg', 0.9); // JPEG для меньшего размера файла
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('document.pdf');
    });
}

export function initExportManager(canvas) {
    document.getElementById('export-png').addEventListener('click', () => exportToPng(canvas));
    document.getElementById('export-pdf').addEventListener('click', () => exportToPdf(canvas));
}