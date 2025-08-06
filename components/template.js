// /components/template.js

import { addTextBlock, addDividerBlock } from './text.js';
import { addImageBlock } from './image.js';
// ИЗМЕНЕНИЕ: Мы больше не импортируем 'makeInteractive' здесь.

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

        // Гибкая логика сборки шаблона
        if (templateData.structure.root_start) {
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

        // Получаем контейнер для блоков
        const articleContainer = canvas.querySelector('.tpl-article');
        if (!articleContainer) {
            console.error('Article container not found in template');
            return;
        }
        
        // Добавляем редактируемые блоки
        if (templateData.blocks) {
            templateData.blocks.forEach(blockInfo => {
                const createFn = blockCreationMap[blockInfo.type];
                if (createFn) {
                    const block = createFn(blockInfo.data);
                    
                    if (blockInfo.position) {
                        block.style.position = 'absolute';
                        if (blockInfo.position.top) block.style.top = blockInfo.position.top;
                        if (blockInfo.position.left) block.style.left = blockInfo.position.left;
                    }
                    
                    if (blockInfo.size) {
                        if (blockInfo.size.width) block.style.width = blockInfo.size.width;
                        if (blockInfo.size.height) block.style.height = blockInfo.size.height;
                    }

                    if (blockInfo.data && blockInfo.data.className) {
                        block.classList.add(blockInfo.data.className);
                    }
                    
                    articleContainer.appendChild(block);

                    // ИЗМЕНЕНИЕ: Отправляем событие, чтобы editor.js мог сделать блок интерактивным.
                    document.dispatchEvent(new CustomEvent('templateBlockReady', {
                        detail: {
                            block: block,
                            container: articleContainer
                        }
                    }));
                }
            });
        }

        // Этот код нужен для корректной перерисовки изображений, оставляем его.
        setTimeout(() => {
            const imageBlocks = articleContainer.querySelectorAll('[data-type="image"]');
            imageBlocks.forEach(imageBlock => {
                const imageContainer = imageBlock.querySelector('.image-container');
                if (imageContainer && imageContainer.style.backgroundImage) {
                    const bgImage = imageContainer.style.backgroundImage;
                    imageContainer.style.backgroundImage = '';
                    setTimeout(() => { imageContainer.style.backgroundImage = bgImage; }, 10);
                }
                
                const contentWrapper = imageBlock.querySelector('.content-wrapper');
                if (contentWrapper && contentWrapper.style.backgroundColor) {
                    const bgColor = contentWrapper.style.backgroundColor;
                    contentWrapper.style.backgroundColor = '';
                    setTimeout(() => { contentWrapper.style.backgroundColor = bgColor; }, 10);
                }
            });
        }, 100);

    } catch (error) {
        console.error('Error applying page template:', error);
    }
}

export async function initPageTemplateSelector() {
    const pageTemplatesContainer = document.getElementById('page-templates-container');
    const canvas = document.getElementById('canvas');
    
    try {
        const blankButton = document.createElement('button');
        blankButton.className = 'page-template-btn active';
        blankButton.textContent = '白紙';
        blankButton.dataset.templateId = 'blank';
        
        blankButton.addEventListener('click', () => {
            pageTemplatesContainer.querySelectorAll('.page-template-btn').forEach(btn => btn.classList.remove('active'));
            blankButton.classList.add('active');
            
            canvas.innerHTML = '';
            canvas.classList.remove('template-mode');
            
            document.dispatchEvent(new CustomEvent('blockCountChanged'));
        });
        
        pageTemplatesContainer.appendChild(blankButton);

        const response = await fetch('templates.json');
        if (!response.ok) throw new Error('Failed to load template index.');
        const templateIndex = await response.json();

        if (pageTemplatesContainer) {
            templateIndex.forEach(templateInfo => {
                const button = document.createElement('button');
                button.className = 'page-template-btn';
                button.textContent = templateInfo.name;
                button.dataset.templateId = templateInfo.id;
                
                button.addEventListener('click', async () => {
                    pageTemplatesContainer.querySelectorAll('.page-template-btn').forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    
                    await applyPageTemplate(templateInfo, canvas);
                    
                    document.dispatchEvent(new CustomEvent('blockCountChanged'));
                });
                pageTemplatesContainer.appendChild(button);
            });
        }

    } catch (error) {
        console.error("Could not initialize page template selector:", error);
    }
}