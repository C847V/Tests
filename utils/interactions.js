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
    
    // ИЗМЕНЕНО: Новая логика удаления
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropArea = block.closest('.drop-area');
        if (dropArea) {
            // Создаем новый пустой плейсхолдер
            const placeholder = document.createElement('span');
            placeholder.textContent = 'Drop Content Here';
            
            // Заменяем всю drop-зону с контентом на новый плейсхолдер
            dropArea.replaceWith(placeholder);
            
            // Важно: чтобы можно было снова бросить элемент,
            // нужно обернуть плейсхолдер в новую drop-зону.
            const newDropArea = document.createElement('div');
            newDropArea.className = 'drop-area';
            newDropArea.appendChild(placeholder);
            placeholder.replaceWith(newDropArea);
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