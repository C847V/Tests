// /components/text.js

import { loadJsonTemplates } from '../utils/templateLoader.js';
import { BaseBlock } from './BaseBlock.js';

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
    // Apply saved style if present
    if (data && data.style) {
        Object.assign(contentContainer.style, data.style);
    }
    
    contentContainer.querySelectorAll('*').forEach(el => {
        el.addEventListener('mousedown', (e) => e.stopPropagation());
    });

    contentWrapper.appendChild(contentContainer);
    block.appendChild(contentWrapper);
    
    return block;
}

// Компонентные версии для новой системы рендеринга
export class TextBlock extends BaseBlock {
    renderContent(dataForBlock) {
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';

        const tagName = (dataForBlock && dataForBlock.tag) ? dataForBlock.tag : 'div';
        const contentEl = document.createElement(tagName);
        contentEl.contentEditable = true;
        if (dataForBlock && dataForBlock.content) {
            contentEl.innerHTML = dataForBlock.content;
        }
        if (dataForBlock && dataForBlock.style) {
            Object.assign(contentEl.style, dataForBlock.style);
        }
        // Persist user edits to state so style changes won't reset content
        let debounceTimer = null;
        const commitContent = () => {
            document.dispatchEvent(new CustomEvent('updateBlockData', {
                detail: { blockId: this.id, newData: { content: contentEl.innerHTML } }
            }));
        };
        contentEl.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(commitContent, 300);
        });
        contentEl.addEventListener('blur', commitContent);
        contentWrapper.appendChild(contentEl);
        return contentWrapper;
    }
}

export class DividerBlock extends BaseBlock {
    renderContent() {
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        const divider = document.createElement('hr');
        contentWrapper.appendChild(divider);
        return contentWrapper;
    }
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

/**
 * Load available text styles (fonts and sizes) from JSON
 */
export async function getTextStyles() {
    return await loadJsonTemplates('templates/elements/text-styles.json');
}