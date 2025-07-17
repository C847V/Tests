// /utils/export.js

async function performExport(canvas, exportFunction) {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });

    canvas.classList.add('export-mode');
    await new Promise(resolve => setTimeout(resolve, 100)); 

    try {
        await exportFunction();
    } catch (error) {
        console.error("Error during export:", error);
        alert("An error occurred during export. See console for details.");
    } finally {
        canvas.classList.remove('export-mode');
    }
}

function exportToPng(canvas) {
    performExport(canvas, async () => {
        const canvasElement = await html2canvas(canvas, { useCORS: true, scale: 2 });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

function exportToPdf(canvas) {
    performExport(canvas, async () => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const canvasElement = await html2canvas(canvas, { useCORS: true, scale: 2 });
        const imgData = canvasElement.toDataURL('image/jpeg', 0.9);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('document.pdf');
    });
}

function exportToExcel(canvas) {
    performExport(canvas, () => {
        const rows = [];
        const textElements = canvas.querySelectorAll('h1, h2, p, li, span, .image-description');
        
        textElements.forEach(el => {
            let text = el.textContent.replace(/(\r\n|\n|\r)/gm, " ").replace(/\s+/g, " ").trim();
            rows.push(`"${text.replace(/"/g, '""')}"`);
        });

        const BOM = "\uFEFF";
        const csvContent = BOM + rows.join("\r\n");
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "document_data.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
}

function exportToWord(canvas) {
    performExport(canvas, async () => {
        const canvasElement = await html2canvas(canvas, { useCORS: true, scale: 2 });
        const dataUrl = canvasElement.toDataURL('image/png');

        const imageHtml = `<img src="${dataUrl}" style="max-width:100%; height:auto;">`;

        const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export HTML to Word</title></head><body>";
        
        const footer = "</body></html>";
        const sourceHTML = header + imageHtml + footer;

        const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
        const fileDownload = document.createElement("a");
        document.body.appendChild(fileDownload);
        fileDownload.href = source;
        fileDownload.download = 'document.doc';
        fileDownload.click();
        document.body.removeChild(fileDownload);
    });
}

// ИЗМЕНЕНО: Убрана функция exportToPptx

export function initExportManager(canvas) {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    sidebar.addEventListener('click', (e) => {
        const target = e.target.closest('.sidebar-btn');
        if (!target) return;

        switch (target.id) {
            case 'export-png':
                exportToPng(canvas);
                break;
            case 'export-pdf':
                exportToPdf(canvas);
                break;
            case 'export-excel':
                exportToExcel(canvas);
                break;
            case 'export-word':
                exportToWord(canvas);
                break;
            // ИЗМЕНЕНО: Убран case для pptx
        }
    });
}