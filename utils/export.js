// /utils/export.js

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
    clone.querySelectorAll('.content-wrapper').forEach(wrapper => {
        wrapper.style.backgroundColor = 'transparent';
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
    
    clone.style.backgroundColor = '#ffffff';
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0px';
    
    const originalRect = canvas.getBoundingClientRect();
    clone.style.width = `${originalRect.width}px`;
    clone.style.height = `${originalRect.height}px`;
    
    document.body.appendChild(clone);

    await new Promise(resolve => setTimeout(resolve, 100));

    try {
        await callback(clone);
    } catch (error) {
        console.error("Error during export:", error);
        alert("An error occurred during export. See console for details.");
    } finally {
        document.body.removeChild(clone);
    }
}

function exportToPng() {
    performPreparation(async (clone) => {
        const canvasElement = await html2canvas(clone, {
            useCORS: true,
            scale: 2,
            width: clone.scrollWidth,
            height: clone.scrollHeight,
            windowWidth: clone.scrollWidth,
            windowHeight: clone.scrollHeight,
            scrollX: 0,
            scrollY: 0,
            letterRendering: true
        });
        const link = document.createElement('a');
        link.download = 'document.png';
        link.href = canvasElement.toDataURL('image/png');
        link.click();
    });
}

function getImageDataUrl(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.drawImage(img, 0, 0);
            resolve({
                dataUrl: canvas.toDataURL('image/jpeg', 0.9),
                width: img.naturalWidth,
                height: img.naturalHeight
            });
        };
        img.onerror = (e) => reject(new Error(`Failed to load image: ${url}`));
        img.src = url;
    });
}

async function prefetchAllImages(clone) {
    const imageMap = new Map();
    const promises = [];
    
    clone.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        const bgImage = style.backgroundImage;
        if (bgImage && bgImage !== 'none') {
            const urlMatch = bgImage.match(/url\("?(.+?)"?\)/);
            if (urlMatch && urlMatch[1]) {
                const url = urlMatch[1];
                if (!imageMap.has(url)) {
                    const promise = getImageDataUrl(url)
                        .then(imgInfo => {
                            imageMap.set(url, imgInfo);
                        })
                        .catch(err => console.error("Image prefetch failed:", err));
                    promises.push(promise);
                }
            }
        }
    });

    await Promise.all(promises);
    return imageMap;
}

function renderNode(node, pdf, parentRect, pt_per_px, imageMap) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node;
    const elStyle = window.getComputedStyle(el);
    const elRect = el.getBoundingClientRect();

    if (elStyle.display === 'none' || elRect.width === 0 || elRect.height === 0) return;

    const x_pt = (elRect.left - parentRect.left) * pt_per_px;
    const y_pt = (elRect.top - parentRect.top) * pt_per_px;
    const w_pt = elRect.width * pt_per_px;
    const h_pt = elRect.height * pt_per_px;

    if (el.tagName === 'HR') {
        pdf.setDrawColor(elStyle.borderTopColor || '#e0e0e0');
        pdf.setLineWidth(parseFloat(elStyle.borderTopWidth) * pt_per_px || 1);
        const line_y_pt = y_pt + h_pt / 2;
        pdf.line(x_pt, line_y_pt, x_pt + w_pt, line_y_pt);
        return;
    }

    const bgColor = elStyle.backgroundColor;
    if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
        pdf.setFillColor(bgColor);
        pdf.rect(x_pt, y_pt, w_pt, h_pt, 'F');
    }

    const bgImage = elStyle.backgroundImage;
    if (bgImage && bgImage !== 'none') {
        const urlMatch = bgImage.match(/url\("?(.+?)"?\)/);
        if (urlMatch && urlMatch[1] && imageMap.has(urlMatch[1])) {
            const imgInfo = imageMap.get(urlMatch[1]);
            const bgSize = elStyle.backgroundSize;
            const bgPos = elStyle.backgroundPosition.split(' ');
            
            let img_w_pt, img_h_pt;
            if (bgSize === 'contain') {
                const imgAspectRatio = imgInfo.width / imgInfo.height;
                const containerAspectRatio = w_pt / h_pt;
                if (imgAspectRatio > containerAspectRatio) {
                    img_w_pt = w_pt;
                    img_h_pt = w_pt / imgAspectRatio;
                } else {
                    img_h_pt = h_pt;
                    img_w_pt = h_pt * imgAspectRatio;
                }
            } else {
                img_w_pt = (parseFloat(bgSize) || imgInfo.width) * pt_per_px;
                img_h_pt = (parseFloat(bgSize) || imgInfo.height) * pt_per_px;
            }

            const bgPosX = bgPos[0] || '0%';
            const bgPosY = bgPos[1] || '50%';

            let x_offset_pt;
            if (bgPosX.endsWith('%')) x_offset_pt = (w_pt - img_w_pt) * (parseFloat(bgPosX) / 100);
            else x_offset_pt = parseFloat(bgPosX) * pt_per_px;

            let y_offset_pt;
            if (bgPosY.endsWith('%')) y_offset_pt = (h_pt - img_h_pt) * (parseFloat(bgPosY) / 100);
            else y_offset_pt = parseFloat(bgPosY) * pt_per_px;

            pdf.addImage(imgInfo.dataUrl, 'JPEG', x_pt + x_offset_pt, y_pt + y_offset_pt, img_w_pt, img_h_pt);
        }
    }

    const borderWidth_px = parseFloat(elStyle.borderTopWidth);
    if (borderWidth_px > 0 && el.dataset.type !== 'divider') {
        const borderColor = elStyle.borderTopColor;
        if (borderColor && borderColor !== 'rgba(0, 0, 0, 0)' && borderColor !== 'transparent') {
            pdf.setLineWidth(borderWidth_px * pt_per_px);
            pdf.setDrawColor(borderColor);
            if (elStyle.borderTopStyle === 'dashed') {
                pdf.setLineDashPattern([3 * pt_per_px, 3 * pt_per_px], 0);
            }
            pdf.rect(x_pt, y_pt, w_pt, h_pt, 'S');
            pdf.setLineDashPattern([], 0);
        }
    }

    const childNodes = Array.from(el.childNodes);
    let textContent = childNodes.filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ').trim();
    if (el.tagName === 'LI' && el.classList.contains('standard-unordered-list-item-01')) {
        textContent = '・' + textContent;
    }

    if (textContent) {
        const fontWeight = elStyle.fontWeight;
        const isBold = fontWeight === 'bold' || parseInt(fontWeight) >= 700;
        pdf.setFont('NotoSansJP', isBold ? 'bold' : 'normal');
        
        const fontSize_px = parseFloat(elStyle.fontSize);
        const fontSize_pt = fontSize_px * pt_per_px;
        pdf.setFontSize(fontSize_pt);
        pdf.setTextColor(elStyle.color);

        const lineHeight_px = parseFloat(elStyle.lineHeight);
        const lineHeightFactor = !isNaN(lineHeight_px) ? lineHeight_px / fontSize_px : 1.15;

        let text_x_pt, textAlign = elStyle.textAlign;
        if (textAlign === 'center') {
            text_x_pt = x_pt + w_pt / 2;
        } else {
            textAlign = (textAlign === 'start' || textAlign === 'end') ? 'left' : textAlign;
            text_x_pt = x_pt + (parseFloat(elStyle.paddingLeft) * pt_per_px);
        }
        
        let text_y_pt = y_pt + (parseFloat(elStyle.paddingTop) * pt_per_px) + fontSize_pt;
        let textOptions = { align: textAlign, lineHeightFactor: lineHeightFactor };
        if ((elStyle.display === 'flex' || elStyle.display === 'grid') && elStyle.alignItems === 'center') {
            text_y_pt = y_pt + h_pt / 2;
            textOptions.baseline = 'middle';
        }
        
        if (elStyle.whiteSpace === 'nowrap') {
            pdf.text(textContent, text_x_pt, text_y_pt, textOptions);
        } else {
            const text_width_pt = (elRect.width - parseFloat(elStyle.paddingLeft) - parseFloat(elStyle.paddingRight)) * pt_per_px - 2;
            const lines = pdf.splitTextToSize(textContent, text_width_pt);
            pdf.text(lines, text_x_pt, text_y_pt, textOptions);
        }
    }

    childNodes.forEach(child => renderNode(child, pdf, parentRect, pt_per_px, imageMap));
}

async function exportToPdfNative() {
    performPreparation(async (clone) => {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
        
        const pt_per_px = 72 / 96;
        const parentRect = clone.getBoundingClientRect();

        const imageMap = await prefetchAllImages(clone);
        renderNode(clone, pdf, parentRect, pt_per_px, imageMap);

        // *** НОВЫЙ БЛОК: Специальная обработка для пользовательских рамок ***
        const borderedBlocks = clone.querySelectorAll('.content-block[class*="border-"]');
        borderedBlocks.forEach(block => {
            const blockRect = block.getBoundingClientRect();
            const x_pt = (blockRect.left - parentRect.left) * pt_per_px;
            const y_pt = (blockRect.top - parentRect.top) * pt_per_px;
            const w_pt = blockRect.width * pt_per_px;
            const h_pt = blockRect.height * pt_per_px;

            // Определяем стиль рамки по классу
            let color = '#333';
            let style = 'solid';
            if (block.classList.contains('border-solid')) { color = '#333'; style = 'solid'; }
            if (block.classList.contains('border-dashed')) { color = '#555'; style = 'dashed'; }
            if (block.classList.contains('border-groove')) { color = '#ccc'; style = 'solid'; } // groove не поддерживается, заменяем на solid
            if (block.classList.contains('border-blue')) { color = '#3498db'; style = 'solid'; }
            if (block.classList.contains('border-red')) { color = '#e74c3c'; style = 'solid'; }
            if (block.classList.contains('border-green')) { color = '#2ecc71'; style = 'solid'; }

            pdf.setLineWidth(8 * pt_per_px); // Толщина рамки 8px
            pdf.setDrawColor(color);

            if (style === 'dashed') {
                pdf.setLineDashPattern([8 * pt_per_px, 8 * pt_per_px], 0);
            }

            pdf.rect(x_pt, y_pt, w_pt, h_pt, 'S');
            pdf.setLineDashPattern([], 0); // Сбрасываем стиль
        });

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
                    const promise = getImageDataUrl(url).then(imgInfo => {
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
                exportToPdfNative(); 
                break;
            case 'export-word':
                exportToWord();
                break;
        }
    });
}