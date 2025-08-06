// /ui/properties-panels/textPanel.js

import { getTextTemplates } from '../../components/text.js';
import { initTextPreviewTooltips } from '../../utils/tooltip.js';

export function createTextPanel(block) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <h3>テキストテンプレート</h3>
            <div id="text-templates-in-properties"></div>
        </div>
    `;
    const textTemplatesContainer = container.querySelector('#text-templates-in-properties');
    
    // Используем async IIFE (Immediately Invoked Function Expression) для загрузки данных
    (async () => {
        const templates = await getTextTemplates();
        templates.forEach((template, index) => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.dataset.templateIndex = index; 
            item.addEventListener('click', () => {
                const wrapper = block.querySelector('.content-wrapper');
                wrapper.innerHTML = '';

                if (template.name === '区切り線') {
                    block.dataset.type = 'divider';
                    wrapper.appendChild(document.createElement('hr'));
                } else {
                    block.dataset.type = 'text';
                    const newContent = document.createElement(template.data.tag);
                    newContent.contentEditable = true;
                    newContent.innerHTML = template.data.content;
                    wrapper.appendChild(newContent);
                }
            });
            textTemplatesContainer.appendChild(item);
        });

        initTextPreviewTooltips(textTemplatesContainer, templates);
    })();

    return container;
}