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
    
    // 1. Настраиваем ОСНОВНОЙ блок, только если он новый
    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'chart';
        // КЛЮЧЕВОЕ ИЗМЕНЕНИЕ: Высота блока будет автоматической
        block.style.height = 'auto';
    }

    // 2. Находим или создаем .content-wrapper. Мы будем работать ТОЛЬКО с ним.
    let contentWrapper = block.querySelector('.content-wrapper');
    if (!contentWrapper) {
        contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        block.appendChild(contentWrapper);
    }

    // 3. Очищаем ТОЛЬКО внутреннее содержимое, сохраняя кнопки и маркеры
    contentWrapper.innerHTML = '';
    contentWrapper.style.padding = '10px'; // Возвращаем стандартный отступ

    // 4. Генерируем новое содержимое на основе опций
    if (options && options.length > 0) {
        options.forEach(optionText => {
            const chartElement = document.createElement('div');
            chartElement.style.padding = '10px';
            chartElement.style.border = '1px solid #eee';
            chartElement.style.marginBottom = '10px';
            chartElement.textContent = `Здесь будет отображаться: ${optionText}`;
            contentWrapper.appendChild(chartElement);
        });
    } else {
        contentWrapper.innerHTML = '<p>Графики не выбраны. Выберите опции на панели.</p>';
    }
    
    // 5. Возвращаем блок
    return block;
}