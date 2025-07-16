// /utils/export.js

/**
 * Prepares the canvas for export and executes the export function.
 * @param {HTMLElement} canvas - The canvas element.
 * @param {Function} exportFunction - The function that performs the actual export (PNG or PDF).
 */
async function performExport(canvas, exportFunction) {
    // Deselect all blocks
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });

    // ИЗМЕНЕНО: Добавляем класс на сам холст
    canvas.classList.add('export-mode');

    // Give the browser time to redraw the DOM
    await new Promise(resolve => setTimeout(resolve, 100)); 

    try {
        await exportFunction();
    } catch (error) {
        console.error("Error during export:", error);
        alert("An error occurred during export. See console for details.");
    } finally {
        // ИЗМЕНЕНО: Убираем класс с холста
        canvas.classList.remove('export-mode');
    }
}

/**
 * Exports the canvas to a PNG image.
 * @param {HTMLElement} canvas - The canvas element.
 */
function exportToPng(canvas) {
    performExport(canvas, async () => {
        const canvasElement = await html2canvas(canvas, { 
            useCORS: true,
            scale: 2
        });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

/**
 * Exports the canvas to a PDF document.
 * @param {HTMLElement} canvas - The canvas element.
 */
function exportToPdf(canvas) {
    performExport(canvas, async () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        const canvasElement = await html2canvas(canvas, { useCORS: true, scale: 2 });
        const imgData = canvasElement.toDataURL('image/jpeg', 0.9);
        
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