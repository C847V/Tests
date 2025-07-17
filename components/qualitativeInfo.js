// /components/qualitativeInfo.js

/**
 * Creates a block with qualitative information fields.
 * @param {object} options - Contains which fields to display.
 * @returns {HTMLElement} The created block element.
 */
// ИЗМЕНЕНО: Имя функции исправлено
export function addQualitativeInfoBlock(options) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.style.width = '90%';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    let html = `<h4>${options.month} の定性情報</h4>`; // "Qualitative Info for..."
    html += '<ul>';
    if (options.showTarget) html += '<li><strong>目標:</strong> <span>[ここに目標を記入]</span></li>';
    if (options.showReview) html += '<li><strong>振返り:</strong> <span>[ここに振返りを記入]</span></li>';
    if (options.showFreeText) html += '<li><strong>自由記入欄:</strong> <span>[自由記述]</span></li>';
    html += '</ul>';

    contentWrapper.innerHTML = html;
    block.appendChild(contentWrapper);
    
    return block;
}