import { makeInteractive } from '../utils/interactions.js';

/**
 * Создает и добавляет текстовый блок в указанную зону.
 * @param {string} tag - HTML-тег ('h1', 'p').
 * @param {string} content - Начальный текст.
 * @param {HTMLElement} targetArea - Зона, куда добавляется блок.
 */
export function addTextBlock(tag, content, targetArea) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.style.backgroundColor = 'transparent';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.innerHTML = `<${tag} contenteditable="true">${content}</${tag}>`;
    
    const editableElement = contentWrapper.querySelector('[contenteditable="true"]');
    editableElement.addEventListener('mousedown', (e) => e.stopPropagation());

    block.appendChild(contentWrapper);
    
    // Заменяем плейсхолдер на реальный контент
    targetArea.innerHTML = '';
    targetArea.style.padding = '0';
    targetArea.style.borderStyle = 'solid'; // Делаем рамку сплошной для наглядности
    targetArea.appendChild(block);

    makeInteractive(block);
}