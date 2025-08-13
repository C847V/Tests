// /utils/tooltip.js

export function initTooltips(scope = document) {
    const triggers = scope.querySelectorAll('.tooltip-trigger');

    triggers.forEach(trigger => {
        const tooltip = trigger.querySelector('.tooltip-text');
        if (!tooltip) return;

        // Проверяем, не была ли эта иконка уже "обучена"
        if (trigger.dataset.tooltipInitialized) {
            return;
        }
        trigger.dataset.tooltipInitialized = 'true';

        const originalParent = trigger;

        const showTooltip = () => {
            document.body.appendChild(tooltip);
            tooltip.classList.add('visible');

            const triggerRect = trigger.getBoundingClientRect();
            
            const top = triggerRect.top - tooltip.offsetHeight - 8;
            const bottom = triggerRect.bottom + 8;
            const left = triggerRect.left + (triggerRect.width / 2) - (tooltip.offsetWidth / 2);

            if (top < 10) {
                tooltip.style.top = `${bottom}px`;
                tooltip.classList.add('bottom');
            } else {
                tooltip.style.top = `${top}px`;
                tooltip.classList.remove('bottom');
            }
            tooltip.style.left = `${left}px`;
        };

        const hideTooltip = () => {
            tooltip.classList.remove('visible');
            originalParent.appendChild(tooltip);
        };

        trigger.addEventListener('mouseenter', showTooltip);
        trigger.addEventListener('mouseleave', hideTooltip);
    });
}

let previewTooltip = null; // Создаем одну подсказку для всего приложения

/**
 * Инициализирует красивые всплывающие превью для кнопок текстовых шаблонов.
 * @param {HTMLElement} container - Элемент, содержащий кнопки шаблонов.
 * @param {Array<object>} templates - Массив объектов шаблонов с полем 'preview'.
 */
export function initTextPreviewTooltips(container, templates) {
    // Создаем элемент подсказки только один раз
    if (!previewTooltip) {
        previewTooltip = document.createElement('div');
        previewTooltip.className = 'text-preview-tooltip';
        document.body.appendChild(previewTooltip);
    }

    const templateItems = container.querySelectorAll('.template-list-item');

    templateItems.forEach(item => {
        item.addEventListener('mouseenter', (e) => {
            const templateIndex = e.target.dataset.templateIndex;
            if (!templateIndex) return;

            const template = templates[templateIndex];
            if (!template || !template.preview) return;

            // Заполняем и показываем подсказку
            previewTooltip.innerHTML = template.preview;
            
            const rect = e.target.getBoundingClientRect();
            previewTooltip.style.display = 'block';
            previewTooltip.style.top = `${rect.top}px`;
            previewTooltip.style.left = `${rect.right + 12}px`;
        });

        item.addEventListener('mouseleave', () => {
            // Прячем подсказку
            previewTooltip.style.display = 'none';
        });
    });
}