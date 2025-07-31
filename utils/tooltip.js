// /utils/tooltip.js

export function initTooltips() {
    const triggers = document.querySelectorAll('.tooltip-trigger');

    triggers.forEach(trigger => {
        const tooltip = trigger.querySelector('.tooltip-text');
        if (!tooltip) return;

        // Сохраняем исходное местоположение подсказки
        const originalParent = trigger;

        const showTooltip = () => {
            // Перемещаем подсказку в body, чтобы она была поверх всего
            document.body.appendChild(tooltip);
            tooltip.classList.add('visible');

            const triggerRect = trigger.getBoundingClientRect();
            
            // Рассчитываем позицию
            const top = triggerRect.top - tooltip.offsetHeight - 8; // 8px отступ
            const bottom = triggerRect.bottom + 8;
            const left = triggerRect.left + (triggerRect.width / 2) - (tooltip.offsetWidth / 2);

            // Проверяем, помещается ли сверху
            if (top < 10) { // 10px - отступ от верха экрана
                // Если нет, показываем снизу
                tooltip.style.top = `${bottom}px`;
                tooltip.classList.add('bottom');
            } else {
                // Если да, показываем сверху
                tooltip.style.top = `${top}px`;
                tooltip.classList.remove('bottom');
            }
            tooltip.style.left = `${left}px`;
        };

        const hideTooltip = () => {
            tooltip.classList.remove('visible');
            // Возвращаем подсказку на ее родное место в HTML
            originalParent.appendChild(tooltip);
        };

        trigger.addEventListener('mouseenter', showTooltip);
        trigger.addEventListener('mouseleave', hideTooltip);
    });
}