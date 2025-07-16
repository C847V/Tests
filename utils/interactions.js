/**
 * Снимает выделение со всех блоков на странице.
 */
export function deselectAllBlocks() {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
}

/**
 * Унифицированная функция для удаления элемента.
 * @param {HTMLElement} element - Элемент, который нужно удалить.
 */
function deleteElement(element) {
    // Находим родительский элемент, который нужно удалить: либо ряд, либо блок с контентом
    const removableParent = element.closest('.layout-container, .drop-area.has-content');
    
    if (removableParent) {
        // Если это ряд внутри .content-rows, просто удаляем его
        if (removableParent.parentElement.classList.contains('content-rows')) {
            removableParent.remove();
        } else {
            // Иначе (для контента внутри ряда) заменяем его на пустую drop-зону
            const newDropArea = document.createElement('div');
            newDropArea.className = 'drop-area';
            newDropArea.innerHTML = '<span>Drop Content Here</span>';
            removableParent.replaceWith(newDropArea);
        }
    }
}

/**
 * Делает блок интерактивным: добавляет выделение и кнопку удаления.
 * @param {HTMLElement} block - Элемент блока контента.
 */
export function makeInteractive(block) {
    const deleteBtn = document.createElement('div');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Удалить блок';
    
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteElement(block);
    });
    
    block.appendChild(deleteBtn);

    block.addEventListener('mousedown', (e) => {
        if (e.target.closest('.content-block')) {
             if (!block.classList.contains('selected')) {
                deselectAllBlocks();
                block.classList.add('selected');
            }
        }
    });
}

/**
 * Инициализирует глобальные слушатели для удаления по клавише Delete.
 */
export function initDeleteListeners() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
            const selectedBlock = document.querySelector('.content-block.selected');
            if (selectedBlock) {
                e.preventDefault();
                deleteElement(selectedBlock);
            }
        }
    });
}