// /components/text.js

import { loadJsonTemplates } from '../utils/templateLoader.js';

/**
 * Creates and returns a simple divider block.
 * @returns {HTMLElement} The created block element.
 */
export function addDividerBlock() {
    const block = document.createElement('div');
    block.className = 'content-block';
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

// Карта, которая связывает строковые имена из JSON с реальными функциями
const creatorMap = {
    addTextBlock: addTextBlock,
    addDividerBlock: addDividerBlock
};

/**
 * Асинхронно загружает текстовые шаблоны и обогащает их ссылками на функции-создатели.
 * @returns {Promise<Array<object>>}
 */
export async function getTextTemplates() {
    const templatesData = await loadJsonTemplates('templates/elements/text-templates.json');
    
    // Преобразуем строковые имена создателей в реальные функции
    return templatesData.map(template => ({
        ...template,
        createFn: creatorMap[template.creator]
    }));
}