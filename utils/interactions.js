/**
 * Снимает выделение со всех блоков на странице.
 */
export function deselectAllBlocks() {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
}

/**
 * Делает блок интерактивным: добавляет выделение, изменение размера и удаление.
 * @param {HTMLElement} block - Элемент блока контента.
 */
export function makeInteractive(block) {
    // --- 1. Выделение блока ---
    block.addEventListener('mousedown', (e) => {
        if (e.target.closest('.content-block') && !e.target.closest('.resize-handle, .delete-btn')) {
             if (!block.classList.contains('selected')) {
                deselectAllBlocks();
                block.classList.add('selected');
            }
        }
    });
    
    // --- 2. Элементы управления (удаление и ресайз) ---
    const deleteBtn = document.createElement('div');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Удалить блок';
    deleteBtn.addEventListener('click', () => block.remove());
    block.appendChild(deleteBtn);

    // Логика перетаскивания и изменения размера больше не нужна в этой версии,
    // так как позиционирование теперь определяется flex-контейнерами.
    // Если понадобится ресайз, его нужно будет реализовывать через изменение flex-свойств.
}

// Инициализация модуля
export function initInteractions(canvas) {}