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
    block.className = 'content-block is-text'; // ИЗМЕНЕНО: Добавлен класс для стилизации
    block.style.backgroundColor = 'transparent';

    if (data.className) {
        block.classList.add(data.className);
    }

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.innerHTML = `<${data.tag} contenteditable="true">${data.content}</${data.tag}>`;
    
    const editableElement = contentWrapper.querySelector('[contenteditable="true"]');
    editableElement.addEventListener('mousedown', (e) => e.stopPropagation());

    block.appendChild(contentWrapper);
    
    targetArea.innerHTML = '';
    targetArea.classList.add('has-content'); 
    targetArea.appendChild(block);

    makeInteractive(block);}