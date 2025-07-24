// /components/qualitativeInfo.js

/**
 * Creates or updates a block with qualitative information.
 * @param {object} options - Contains which fields to display.
 * @param {HTMLElement|null} existingBlock - Optional. The block to update.
 * @returns {HTMLElement} The created block element.
 */
export function addQualitativeInfoBlock(options, existingBlock = null) {
    const block = existingBlock || document.createElement('div');
    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'qualitative-info';
    }

    block.innerHTML = '';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper qualitative-info-vertical';

    const header = document.createElement('h4');
    header.className = 'qualitative-info-main-header';
    header.textContent = `${options.month || 'YYYY-MM'} の定性情報`;

    const fieldsContainer = document.createElement('div');
    fieldsContainer.className = 'qualitative-info-fields-container';

    let fieldsHtml = '';
    
    if (options.showTarget) {
        fieldsHtml += `<div class="qualitative-field"><label>目標</label><div contenteditable="true">[ここに目標を記入]</div></div>`;
    }
    if (options.showReview) {
        fieldsHtml += `<div class="qualitative-field"><label>振返り</label><div contenteditable="true">[ここに振返りを記入]</div></div>`;
    }
    if (options.showFreeText) {
        fieldsHtml += `<div class="qualitative-field"><label>自由記入欄</label><div contenteditable="true">[自由記述]</div></div>`;
    }
    
    fieldsContainer.innerHTML = fieldsHtml;

    if (!options.showTarget && !options.showReview && !options.showFreeText) {
        fieldsContainer.innerHTML = '<p>項目が選択されていません。</p>';
    }

    contentWrapper.appendChild(header);
    contentWrapper.appendChild(fieldsContainer);

    contentWrapper.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.addEventListener('mousedown', e => e.stopPropagation());
    });

    block.appendChild(contentWrapper);
    
    return block;
}