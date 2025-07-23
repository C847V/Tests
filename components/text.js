// /components/text.js

import { makeInteractive } from '../utils/interactions.js';

/**
 * Creates and returns a simple divider block.
 * @returns {HTMLElement} The created block element.
 */
export function addDividerBlock() {
    const block = document.createElement('div');
    block.className = 'content-block';
    // ИЗМЕНЕНИЕ: Присваиваем правильный тип "divider"
    block.dataset.type = 'divider'; 
    block.style.height = 'auto';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    
    const divider = document.createElement('hr');
    contentWrapper.appendChild(divider);
    block.appendChild(contentWrapper);
    
    return block;
}

/**
 * Returns an array of text templates for the accordion.
 * @returns {Array<object>}
 */
export function getTextTemplates() {
    return [
        {
            name: 'タイトル',
            createFn: addTextBlock,
            data: { 
                tag: 'div',
                content: '<h2 class="text-template-title" contenteditable="true">ここに見出しを入力</h2>' 
            }
        },
        {
            name: '本文',
            createFn: addTextBlock,
            data: { 
                tag: 'div',
                content: '<p class="text-template-body" contenteditable="true">ここに本文を入力してください。</p>' 
            }
        },
        {
            name: 'タイトル＋本文',
            createFn: addTextBlock,
            data: { 
                tag: 'div',
                content: `
                    <h2 class="text-template-title" contenteditable="true">ここに見出しを入力</h2>
                    <p class="text-template-body" contenteditable="true">ここに本文を入力してください。</p>
                `
            }
        },
        {
            name: '区切り線',
            createFn: addDividerBlock,
            data: {}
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
    
    const contentContainer = document.createElement(data.tag || 'div');
    contentContainer.innerHTML = data.content;
    
    contentContainer.querySelectorAll('*').forEach(el => {
        el.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    contentWrapper.appendChild(contentContainer);
    block.appendChild(contentWrapper);
    
    return block;
}