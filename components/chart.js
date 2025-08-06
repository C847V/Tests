// /components/chart.js

/**
 * Creates or updates a block with chart information.
 * This function is designed to preserve the block's interactive elements (delete, resize).
 * @param {Array<string>} options - An array of selected chart/table names.
 * @param {HTMLElement|null} existingBlock - Optional. The block to update.
 * @returns {HTMLElement} The created or updated block element.
 */
export function addChartBlock(options, existingBlock = null) {
    const block = existingBlock || document.createElement('div');
    
    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'chart';
        block.style.height = 'auto';
    }

    let contentWrapper = block.querySelector('.content-wrapper');
    if (!contentWrapper) {
        contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        block.appendChild(contentWrapper);
    }

    contentWrapper.innerHTML = '';
    contentWrapper.style.padding = '10px';

    if (options && options.length > 0) {
        options.forEach(optionText => {
            const chartElement = document.createElement('div');
            chartElement.style.padding = '10px';
            chartElement.style.border = '1px solid #eee';
            chartElement.style.marginBottom = '10px';
            // --- ИЗМЕНЕНИЕ ЗДЕСЬ: Текст переведен на японский ---
            chartElement.textContent = `表示内容: ${optionText}`;
            contentWrapper.appendChild(chartElement);
        });
    } else {
        // --- ИЗМЕНЕНИЕ ЗДЕСЬ: Текст переведен на японский ---
        contentWrapper.innerHTML = '<p>グラフは選択されていません。パネルでオプションを選択してください。</p>';
    }
    
    return block;
}