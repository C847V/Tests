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
        block.style.height = 'auto';
    }

    let contentWrapper = block.querySelector('.content-wrapper');
    if (!contentWrapper) {
        contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        block.appendChild(contentWrapper);
    }

    contentWrapper.innerHTML = '';
    contentWrapper.style.padding = '0';

    const tableContainer = document.createElement('div');
    tableContainer.className = 'qualitative-info-table';

    const header = document.createElement('div');
    header.className = 'qualitative-info-header';
    const monthString = options.month || new Date().toISOString().slice(0, 7);
    const [year, month] = monthString.split('-');
    header.textContent = `${year}年${parseInt(month, 10)}月 の定性情報`;
    tableContainer.appendChild(header);

    const tableBody = document.createElement('div');
    tableBody.className = 'qualitative-info-body';

    let fieldsHtml = '';
    if (options.showTarget) {
        fieldsHtml += `<div class="qualitative-info-row"><div class="qualitative-info-label">目標</div><div class="qualitative-info-value" contenteditable="true"></div></div>`;
    }
    if (options.showReview) {
        fieldsHtml += `<div class="qualitative-info-row"><div class="qualitative-info-label">振返り</div><div class="qualitative-info-value" contenteditable="true"></div></div>`;
    }
    if (options.showFreeText) {
        fieldsHtml += `<div class="qualitative-info-row"><div class="qualitative-info-label">自由記入欄</div><div class="qualitative-info-value" contenteditable="true"></div></div>`;
    }
    
    tableBody.innerHTML = fieldsHtml;

    if (!options.showTarget && !options.showReview && !options.showFreeText) {
        tableBody.innerHTML = '<p class="qualitative-info-empty">項目が選択されていません。サイドバーで表示する項目を選択してください。</p>';
    }

    tableContainer.appendChild(tableBody);
    contentWrapper.appendChild(tableContainer);

    contentWrapper.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.addEventListener('mousedown', e => e.stopPropagation());
    });

    block.appendChild(contentWrapper);
    
    return block;
}