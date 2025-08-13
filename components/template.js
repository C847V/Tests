// /components/template.js

import { state } from '../logic/stateManager.js';
// В шаблонном модуле мы больше не создаём DOM-блоки напрямую —
// вместо этого добавляем блоки в состояние для корректной интерактивности.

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

        // 1. Собираем статическую структуру (шапка, подвал)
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

        // 2. Готовим массив блоков из шаблона
        const newBlocks = (templateData.blocks || []).map(blockInfo => {
            let type = null;
            if (blockInfo.type === 'textBlock') type = 'text';
            else if (blockInfo.type === 'dividerBlock') type = 'divider';
            else if (blockInfo.type === 'imageBlock') type = 'image';
            else if (blockInfo.type === 'studentInfoBlock') type = 'student-info';
            else if (blockInfo.type === 'qualitativeInfoBlock') type = 'qualitative-info';
            else if (blockInfo.type === 'chartBlock') type = 'chart';

            if (!type) return null;

            const data = { ...(blockInfo.data || {}) };
            if (type === 'image') {
                if (data.type && data.value && data.dataType) {
                    if (data.dataType === 'color-background' || data.type === 'color') data.backgroundColor = data.value;
                    else if (data.dataType === 'image' || data.type === 'url') data.imageSrc = data.value;
                }
            }

            return {
                // ID будет присвоен в stateManager для каждого студента
                type,
                position: blockInfo.position || { top: '50px', left: '50px' },
                size: blockInfo.size || { width: '300px', height: 'auto' },
                data,
                widthClass: null
            };
        }).filter(Boolean); // Убираем null, если тип не распознан

        // 3. Передаем массив блоков в stateManager для применения ко всем студентам
        state.applyTemplateToSelectedStudents(newBlocks);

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

            // Очищаем фон шаблона
            canvas.innerHTML = '';
            canvas.classList.remove('template-mode');
            
            // Очищаем блоки для всех выбранных студентов, передавая пустой массив
            state.applyTemplateToSelectedStudents([]);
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
                });
                pageTemplatesContainer.appendChild(button);
            });
        }

    } catch (error) {
        console.error("Could not initialize page template selector:", error);
    }
}