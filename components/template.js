// /components/template.js

import { addTextBlock, addDividerBlock } from './text.js';
import { addImageBlock } from './image.js';

const blockCreationMap = {
    textBlock: addTextBlock,
    dividerBlock: addDividerBlock,
    imageBlock: addImageBlock
};

// Кэш для загруженных файлов шаблонов, чтобы не загружать их повторно
let loadedTemplateFiles = new Map();

async function getTemplateData(templateId, templateFile) {
    // Проверяем, загружен ли уже этот файл
    if (!loadedTemplateFiles.has(templateFile)) {
        const response = await fetch(templateFile);
        if (!response.ok) throw new Error(`Failed to load ${templateFile}`);
        const fileData = await response.json();
        loadedTemplateFiles.set(templateFile, fileData);
    }
    
    // Получаем данные из кэша и возвращаем нужный шаблон
    const allTemplatesInData = loadedTemplateFiles.get(templateFile);
    return allTemplatesInData[templateId];
}

async function applyPageTemplate(templateInfo, canvas) {
    try {
        const templateData = await getTemplateData(templateInfo.id, templateInfo.file);
        if (!templateData) throw new Error(`Template with id "${templateInfo.id}" not found in ${templateInfo.file}`);

        canvas.innerHTML = '';
        canvas.classList.add('template-mode');

        // --- НАЧАЛО ИЗМЕНЕНИЙ: ГИБКАЯ ЛОГИКА СБОРКИ ---

        // Проверяем, есть ли у шаблона кастомная структура с root_start
        if (templateData.structure.root_start) {
            // --- ПУТЬ ДЛЯ СЛОЖНЫХ ШАБЛОНОВ (как "positive") ---
            // Собираем HTML из частей, включая декорации из root_start
            const templateHTML = `
                ${templateData.structure.root_start}
                    ${templateData.structure.header || ''}
                    <article class="tpl-article" style="position: relative;"></article>
                    ${templateData.structure.footer || ''}
                ${templateData.structure.root_end || ''}
            `;
            const templateFragment = document.createRange().createContextualFragment(templateHTML);
            canvas.appendChild(templateFragment);

        } else {
            // --- ПУТЬ ДЛЯ ПРОСТЫХ ШАБЛОНОВ (как "standard" и "cute") ---
            // Программно создаем корневой div, чтобы Flexbox всегда работал
            const templateRoot = document.createElement('div');
            templateRoot.id = templateInfo.id;

            const parser = new DOMParser();

            if (templateData.structure.header) {
                const headerDoc = parser.parseFromString(templateData.structure.header, 'text/html');
                templateRoot.appendChild(headerDoc.body.firstChild);
            }

            const article = document.createElement('article');
            article.className = 'tpl-article';
            article.style.position = 'relative';
            templateRoot.appendChild(article);

            if (templateData.structure.footer) {
                const footerDoc = parser.parseFromString(templateData.structure.footer, 'text/html');
                templateRoot.appendChild(footerDoc.body.firstChild);
            }
            
            canvas.appendChild(templateRoot);
        }

        // --- КОНЕЦ ИЗМЕНЕНИЙ ---
        
        // Добавляем редактируемые блоки (этот код остается без изменений)
        if (templateData.blocks) {
            templateData.blocks.forEach(blockInfo => {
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
        // Загружаем "индексный" файл
        const response = await fetch('templates.json');
        if (!response.ok) throw new Error('Failed to load template index.');
        const templateIndex = await response.json();

        if (pageTemplatesContainer) {
            templateIndex.forEach(templateInfo => {
                const button = document.createElement('button');
                button.className = 'page-template-btn';
                button.textContent = templateInfo.name;
                button.addEventListener('click', () => {
                    applyPageTemplate(templateInfo, canvas);
                });
                pageTemplatesContainer.appendChild(button);
            });
        }
    } catch (error) {
        console.error("Could not initialize page template selector:", error);
    }
}