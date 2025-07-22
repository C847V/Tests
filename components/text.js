// /components/text.js

import { makeInteractive } from '../utils/interactions.js';

/**
 * Returns an array of text templates for the accordion.
 * @returns {Array<object>}
 */
export function getTextTemplates() {
    // ИЗМЕНЕНИЕ: Обновленный список шаблонов согласно требованиям
    return [
        {
            name: 'タイトル', // Заголовок
            data: { 
                tag: 'div', // Используем div как контейнер
                content: '<h2 class="text-template-title" contenteditable="true">ここに見出しを入力</h2>' 
            }
        },
        {
            name: '本文', // Основной текст
            data: { 
                tag: 'div',
                content: '<p class="text-template-body" contenteditable="true">ここに本文を入力してください。</p>' 
            }
        },
        {
            name: 'タイトル＋本文', // Заголовок + Основной текст
            data: { 
                tag: 'div',
                content: `
                    <h2 class="text-template-title" contenteditable="true">ここに見出しを入力</h2>
                    <p class="text-template-body" contenteditable="true">ここに本文を入力してください。</p>
                `
            }
        }
    ];
}

/**
 * Creates and returns a text block element.
 * @param {object} data - Template data {tag, content}.
 * @returns {HTMLElement} The created block element.
 */
export function addTextBlock(data) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'text';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    
    // Создаем контейнер, который будет содержать HTML из шаблона
    const contentContainer = document.createElement(data.tag || 'div');
    contentContainer.innerHTML = data.content;
    
    // Делаем все дочерние элементы неперетаскиваемыми, чтобы работал только drag-n-drop блока
    contentContainer.querySelectorAll('*').forEach(el => {
        el.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    contentWrapper.appendChild(contentContainer);
    block.appendChild(contentWrapper);
    
    return block;
}