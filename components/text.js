import { makeInteractive } from '../utils/interactions.js';

/**
 * Возвращает массив с шаблонами текста для аккордеона.
 * @returns {Array<object>}
 */
export function getTextTemplates() {
    return [
        {
            name: 'Заголовок',
            data: { tag: 'h1', content: 'Новый заголовок' }
        },
        {
            name: 'Параграф',
            data: { tag: 'p', content: 'Это новый параграф. Вы можете редактировать этот текст.' }
        },
        {
            name: 'Цитата',
            data: { tag: 'p', content: 'Вдохновляющая цитата...', className: 'text-style-quote' }
        }
    ];
}

/**
 * Создает и добавляет текстовый блок в указанную зону.
 * @param {object} data - Данные шаблона {tag, content, className}.
 * @param {HTMLElement} targetArea - Зона, куда добавляется блок.
 */
export function addTextBlock(data, targetArea) {
    const block = document.createElement('div');
    block.className = 'content-block is-text';
    block.style.backgroundColor = 'transparent';

    if (data.className) {
        block.classList.add(data.className);
    }

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    
    const editableElement = document.createElement(data.tag);
    editableElement.contentEditable = true;
    editableElement.innerHTML = data.content;
    
    // ИЗМЕНЕНО: Новая, надежная логика ограничения ввода через MutationObserver
    const observer = new MutationObserver((mutations) => {
        // Проверяем, не выходит ли высота контента за пределы видимой области
        if (editableElement.scrollHeight > editableElement.clientHeight) {
            // Отключаем наблюдатель, чтобы избежать бесконечного цикла при отмене
            observer.disconnect();
            // Отменяем последнее действие, которое привело к переполнению
            document.execCommand('undo');
            // Снова подключаем наблюдатель
            observer.observe(editableElement, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }
    });

    // Начинаем наблюдение за изменениями
    observer.observe(editableElement, {
        childList: true, // следить за добавлением/удалением дочерних узлов
        subtree: true,   // следить за всеми потомками
        characterData: true // следить за изменениями текстового содержимого
    });

    editableElement.addEventListener('mousedown', (e) => e.stopPropagation());

    contentWrapper.appendChild(editableElement);
    block.appendChild(contentWrapper);
    
    targetArea.innerHTML = '';
    targetArea.classList.add('has-content'); 
    targetArea.appendChild(block);

    makeInteractive(block);
}