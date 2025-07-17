// /components/qualitativeInfo.js

/**
 * Creates a block with qualitative information fields.
 * @param {object} options - Contains which fields to display.
 * @returns {HTMLElement} The created block element.
 */
export function addQualitativeInfoBlock(options) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.style.width = '90%';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    let html = `<h4>${options.month || 'YYYY-MM'} の定性情報</h4>`;
    html += '<ul>';
    
    // ИЗМЕНЕНО: Добавлен атрибут contenteditable="true"
    if (options.showTarget) {
        html += `<li><strong>目標:</strong> <span contenteditable="true">[ここに目標を記入]</span></li>`;
    }
    if (options.showReview) {
        html += `<li><strong>振返り:</strong> <span contenteditable="true">[ここに振返りを記入]</span></li>`;
    }
    if (options.showFreeText) {
        html += `<li><strong>自由記入欄:</strong> <span contenteditable="true">[自由記述]</span></li>`;
    }
    
    html += '</ul>';

    // Если ничего не выбрано, добавим сообщение
    if (!options.showTarget && !options.showReview && !options.showFreeText) {
        html += '<p>項目が選択されていません。</p>';
    }

    contentWrapper.innerHTML = html;

    // Предотвращаем перетаскивание блока при попытке выделить текст для редактирования
    contentWrapper.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.addEventListener('mousedown', e => e.stopPropagation());
    });

    block.appendChild(contentWrapper);
    
    return block;
}