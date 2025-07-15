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
 * Заменяет целевую зону на макет с одной колонкой.
 * @param {HTMLElement} targetArea - Зона, в которую бросили макет.
 */
export function createFullWidthLayout(targetArea) {
    const newDropArea = createDropArea();
    targetArea.replaceWith(newDropArea);
}

/**
 * Заменяет целевую зону на макет с двумя колонками.
 * @param {HTMLElement} targetArea - Зона, в которую бросили макет.
 */
export function createHalfWidthLayout(targetArea) {
    const container = document.createElement('div');
    container.className = 'layout-container';

    container.appendChild(createDropArea());
    container.appendChild(createDropArea());

    targetArea.replaceWith(container);
}