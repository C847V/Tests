/**
 * Создает новую пустую зону для сброса контента.
 * @returns {HTMLElement} - Новый элемент drop-area.
 */
function createDropArea() {
    const area = document.createElement('div');
    area.className = 'drop-area';
    area.innerHTML = '<span>Drop Content Here</span>';
    return area;
}

/**
 * Создает и возвращает элемент макета с одной колонкой (полная ширина).
 * @returns {HTMLElement}
 */
export function createFullWidthLayout() {
    // Для полной ширины мы просто возвращаем новую drop-зону,
    // которая будет занимать всю ширину родительского контейнера.
    return createDropArea();
}

/**
 * Создает и возвращает элемент макета с двумя колонками (половинчатая ширина).
 * @returns {HTMLElement}
 */
export function createHalfWidthLayout() {
    const container = document.createElement('div');
    container.className = 'layout-container';

    // В контейнер добавляем две зоны для контента
    container.appendChild(createDropArea());
    container.appendChild(createDropArea());

    return container;
}