// /logic/projectManager.js (Финальная версия)

import { addTextBlock, addDividerBlock } from '../components/text.js';
import { addImageBlock } from '../components/image.js';

// --- ЛОГИКА СОХРАНЕНИЯ (остается без изменений) ---

async function urlToBase64(url) {
    return new Promise((resolve) => {
        if (url.startsWith('data:image')) {
            return resolve(url);
        }
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            try {
                const dataURL = canvas.toDataURL('image/png');
                resolve(dataURL);
            } catch (e) {
                console.warn(`Не удалось конвертировать ${url} в Base64 из-за политики CORS. Сохраняется оригинальная ссылка.`, e);
                resolve(url);
            }
        };
        img.onerror = () => {
            console.error(`Не удалось загрузить изображение по ссылке: ${url}`);
            resolve(url);
        };
        img.src = url;
    });
}

async function getCanvasAsJson() {
    const canvas = document.getElementById('canvas');
    const templateRoot = canvas.querySelector('[id$="-filled"]');
    let finalJson;
    let blockContainer;

    if (templateRoot) {
        blockContainer = canvas.querySelector('.tpl-article');
        if (!blockContainer) {
            console.error("Ошибка: не удалось найти контейнер контента (<article>) в шаблоне.");
            return null;
        }

        const rootOpeningTag = templateRoot.outerHTML.split(templateRoot.innerHTML)[0];
        let decorativeElementsHTML = '';

        for (const child of templateRoot.children) {
            const tagName = child.tagName.toUpperCase();
            if (tagName === 'HEADER' || tagName === 'ARTICLE' || tagName === 'FOOTER') {
                break;
            }
            decorativeElementsHTML += child.outerHTML;
        }

        finalJson = {
            name: templateRoot.id,
            structure: {
                root_start: rootOpeningTag + decorativeElementsHTML,
                header: templateRoot.querySelector('header')?.outerHTML || '',
                footer: templateRoot.querySelector('footer')?.outerHTML || '',
                root_end: '</div>'
            },
            blocks: []
        };
    } else {
        blockContainer = canvas;
        finalJson = { name: 'blank', structure: { header: '', footer: '' }, blocks: [] };
    }

    const blocks = blockContainer.querySelectorAll('.content-block');
    const blockPromises = Array.from(blocks).map(async (block) => {
        const blockInfo = {
            type: block.dataset.type === 'divider' ? 'dividerBlock' : (block.dataset.type === 'image' ? 'imageBlock' : 'textBlock'),
            position: { top: block.style.top, left: block.style.left },
            size: { width: block.style.width, height: block.style.height },
            data: {}
        };

        if (block.dataset.type === 'image') {
            const contentWrapper = block.querySelector('.content-wrapper');
            const imageElement = contentWrapper.querySelector('.photo-image');
            const frame = contentWrapper.querySelector('.photo-frame-overlay');
            const description = block.querySelector('.image-description');
            blockInfo.data = {};
            if (contentWrapper.style.backgroundColor) {
                blockInfo.data.backgroundColor = contentWrapper.style.backgroundColor;
            }
            if (imageElement && imageElement.src) {
                blockInfo.data.imageSrc = await urlToBase64(imageElement.src);
            }
            if (frame && frame.src) {
                blockInfo.data.frameSrc = frame.getAttribute('src');
            }
            if (description) {
                blockInfo.data.descriptionHTML = description.innerHTML;
            }
        } else {
            const contentWrapper = block.querySelector('.content-wrapper');
            if (contentWrapper) {
                 blockInfo.data = { tag: 'div', content: contentWrapper.innerHTML };
            }
        }
        return blockInfo;
    });

    finalJson.blocks = await Promise.all(blockPromises);
    return finalJson;
}

async function saveProject() {
    const projectName = prompt("プロジェクト名を入力してください:", "無題のドキュメント");
    if (!projectName || projectName.trim() === "") return;

    alert("プロジェクトを保存しています...");
    const templateData = await getCanvasAsJson();
    if (!templateData) {
        alert("保存に失敗しました。");
        return;
    }

    const projectsJSON = localStorage.getItem('my_saved_templates');
    const projects = projectsJSON ? JSON.parse(projectsJSON) : [];
    const newProject = {
        id: `proj_${Date.now()}`,
        name: projectName,
        savedAt: new Date().toISOString(),
        templateData: templateData
    };
    projects.unshift(newProject);
    
    try {
        localStorage.setItem('my_saved_templates', JSON.stringify(projects));
        alert(`プロジェクト「${projectName}」が保存されました。`);
    } catch (e) {
        console.error("Ошибка сохранения в localStorage:", e);
        alert("保存に失敗しました。");
    }
}

// --- ЛОГИКА ЗАГРУЗКИ (теперь это экспортируемая функция) ---

/**
 * Загружает проект по ID и отрисовывает его на холсте.
 * @param {string} projectId - ID проекта для загрузки.
 * @returns {Promise<void>}
 */
export async function loadProjectById(projectId) {
    const canvas = document.getElementById('canvas');
    const projectsJSON = localStorage.getItem('my_saved_templates');
    const projects = projectsJSON ? JSON.parse(projectsJSON) : [];
    const projectToLoad = projects.find(p => p.id === projectId);

    if (!projectToLoad) {
        console.error('Проект для загрузки не найден!');
        alert('保存したプロジェクトの読み込みに失敗しました。');
        return;
    }

    const templateData = projectToLoad.templateData;
    canvas.innerHTML = '';
    canvas.classList.add('template-mode');

    const templateHTML = `
        ${templateData.structure.root_start || ''}
            ${templateData.structure.header || ''}
            <article class="tpl-article" style="position: relative;"></article>
            ${templateData.structure.footer || ''}
        ${templateData.structure.root_end || ''}
    `;
    const templateFragment = document.createRange().createContextualFragment(templateHTML);
    canvas.appendChild(templateFragment);

    const blockCreationMap = {
        textBlock: addTextBlock,
        dividerBlock: addDividerBlock,
        imageBlock: addImageBlock
    };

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
}

// --- ЕДИНАЯ ФУНКЦИЯ ИНИЦИАЛИЗАЦИИ ---

export function initProjectManager() {
    // Инициализация только сохранения
    const saveProjectBtn = document.getElementById('save-project-btn');
    if (saveProjectBtn) {
        saveProjectBtn.addEventListener('click', saveProject);
    }
}