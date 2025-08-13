// /components/qualitativeInfo.js (Компонентная версия)

import { BaseBlock } from './BaseBlock.js';

export class QualitativeInfoBlock extends BaseBlock {
    renderContent(dataForBlock) {
        const { options = {}, month, target = '', review = '', freeText = '' } = dataForBlock;
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        contentWrapper.style.padding = '0';

        const tableContainer = document.createElement('div');
        tableContainer.className = 'qualitative-info-table';

        const header = document.createElement('div');
        header.className = 'qualitative-info-header';
        const [year, monthNum] = (month || new Date().toISOString().slice(0, 7)).split('-');
        header.textContent = `${year}年${parseInt(monthNum, 10)}月 の定性情報`;
        tableContainer.appendChild(header);

        const tableBody = document.createElement('div');
        tableBody.className = 'qualitative-info-body';

        const rows = [];
        if (options.showTarget) rows.push({ key: 'target', label: '目標', value: target });
        if (options.showReview) rows.push({ key: 'review', label: '振返り', value: review });
        if (options.showFreeText) rows.push({ key: 'freeText', label: '自由記入欄', value: freeText });

        if (rows.length === 0) {
            tableBody.innerHTML = '<p class="qualitative-info-empty">項目が選択されていません。</p>';
        } else {
            rows.forEach(row => {
                const rowEl = document.createElement('div');
                rowEl.className = 'qualitative-info-row';
                rowEl.innerHTML = `<div class="qualitative-info-label">${row.label}</div>`;
                const valEl = document.createElement('div');
                valEl.className = 'qualitative-info-value';
                valEl.contentEditable = true;
                valEl.innerHTML = row.value || '';

                let timer = null;
                const commit = () => {
                    const newData = {}; newData[row.key] = valEl.innerHTML;
                    document.dispatchEvent(new CustomEvent('updateBlockData', {
                        detail: { blockId: this.id, newData }
                    }));
                };
                valEl.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(commit, 300); });
                valEl.addEventListener('blur', commit);

                rowEl.appendChild(valEl);
                tableBody.appendChild(rowEl);
            });
        }

        tableContainer.appendChild(tableBody);
        contentWrapper.appendChild(tableContainer);
        
        return contentWrapper;
    }
}