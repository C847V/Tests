/**
 * Снимает выделение со всех блоков на странице.
 */
export function deselectAllBlocks() {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
}

/**
 * Делает блок интерактивным: добавляет выделение и кнопку удаления.
 * @param {HTMLElement} block - Элемент блока контента.
 */
export function makeInteractive(block) {
    // --- Кнопка удаления ---
    const deleteBtn = document.createElement('div');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Удалить блок';
    
    // ИЗМЕНЕНО: Полностью новая, умная логика удаления
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Находим родительский элемент, который нужно удалить.
        // Это может быть либо .drop-area (в Header/Footer), либо .layout-container (в Main Content)
        const removableParent = block.closest('.drop-area.has-content, .layout-container');
        
        if (removableParent) {
            const mainContentRows = document.querySelector('.main-content-rows');
            
            // Проверяем, находится ли удаляемый элемент внутри основной зоны
            if (mainContentRows.contains(removableParent)) {
                // Если да, просто удаляем этот ряд (removableParent)
                removableParent.remove();
            } else {
                // Если это Header или Footer, заменяем его на пустую drop-зону
                const newDropArea = document.createElement('div');
                newDropArea.className = 'drop-area';
                newDropArea.innerHTML = '<span>Drop Layout or Content Here</span>';
                removableParent.replaceWith(newDropArea);
            }
        }
    });
    
    block.appendChild(deleteBtn);

    // --- Выделение блока ---
    block.addEventListener('mousedown', (e) => {
        if (e.target.closest('.content-block')) {
             if (!block.classList.contains('selected')) {
                deselectAllBlocks();
                block.classList.add('selected');
            }
        }
    });
}