// /components/template.js

import { addTextBlock, addDividerBlock } from './text.js';
import { addImageBlock } from './image.js';

const blockCreationMap = {
    textBlock: addTextBlock,
    dividerBlock: addDividerBlock,
    imageBlock: addImageBlock
};

let templatesData = null;

async function getTemplatesData() {
    if (!templatesData) {
        const response = await fetch('templates.json');
        if (!response.ok) throw new Error('Failed to load templates.json');
        templatesData = await response.json();
    }
    return templatesData;
}

async function applyPageTemplate(templateId, canvas) {
    try {
        const data = await getTemplatesData();
        const templateInfo = data[templateId];
        if (!templateInfo) throw new Error(`Template with id "${templateId}" not found in templates.json`);

        canvas.innerHTML = '';
        canvas.classList.add('template-mode');

        const templateRoot = document.createElement('div');
        templateRoot.id = templateId;
        
        const parser = new DOMParser();

        if (templateInfo.structure.header) {
            const headerDoc = parser.parseFromString(templateInfo.structure.header, 'text/html');
            templateRoot.appendChild(headerDoc.body.firstChild);
        }

        const article = document.createElement('article');
        article.className = 'tpl-article';
        article.style.position = 'relative';
        templateRoot.appendChild(article);

        if (templateInfo.structure.footer) {
            const footerDoc = parser.parseFromString(templateInfo.structure.footer, 'text/html');
            templateRoot.appendChild(footerDoc.body.firstChild);
        }
        
        canvas.appendChild(templateRoot);

        if (templateInfo.blocks) {
            templateInfo.blocks.forEach(blockInfo => {
                const createFn = blockCreationMap[blockInfo.type];
                if (createFn) {
                    document.dispatchEvent(new CustomEvent('addBlockFromTemplate', {
                        detail: {
                            createFn: createFn,
                            data: blockInfo.data,
                            options: {
                                position: blockInfo.position,
                                size: blockInfo.size
                            }
                        }
                    }));
                }
            });
        }

    } catch (error) {
        console.error('Error applying page template:', error);
    }
}

export async function initPageTemplateSelector() {
    const pageTemplatesContainer = document.getElementById('page-templates-container');
    const canvas = document.getElementById('canvas');
    
    try {
        const data = await getTemplatesData();
        const templates = Object.keys(data).map(id => ({ id, name: data[id].name }));

        if (pageTemplatesContainer) {
            templates.forEach(template => {
                const button = document.createElement('button');
                button.className = 'page-template-btn';
                button.textContent = template.name;
                button.addEventListener('click', () => {
                    applyPageTemplate(template.id, canvas);
                });
                pageTemplatesContainer.appendChild(button);
            });
        }
    } catch (error) {
        console.error("Could not initialize page template selector:", error);
    }
}