// /utils/projectSave.js

/**
 * Улучшенная, отказоустойчивая функция для конвертации URL в Base64.
 * Всегда возвращает (resolves) строку: либо данные в Base64, либо исходный URL в случае ошибки.
 * @param {string} url - URL изображения для конвертации.
 * @returns {Promise<string>}
 */
function urlToBase64(url) {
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

/**
 * Сканирует холст и собирает его полное состояние в виде JSON-объекта.
 * @returns {Promise<object|null>}
 */
async function getCanvasAsJson() {
    const canvas = document.getElementById('canvas');
    const templateRoot = canvas.querySelector('[id$="-filled"]');
    let finalJson;
    let blockContainer;

    if (templateRoot) {
        blockContainer = canvas.querySelector('.tpl-article');
        if (!blockContainer) {
            console.error("Ошибка: не удалось найти контейнер контента (<article>) в шаблоне.");
            alert("Ошибка сохранения: не найден контейнер контента в шаблоне.");
            return null;
        }
        finalJson = {
            name: templateRoot.id,
            structure: {
                root_start: templateRoot.outerHTML.split(templateRoot.innerHTML)[0],
                header: templateRoot.querySelector('header')?.outerHTML || '',
                footer: templateRoot.querySelector('footer')?.outerHTML || '',
                root_end: '</div>'
            },
            blocks: []
        };
    } else {
        blockContainer = canvas;
        finalJson = {
            name: 'blank',
            structure: { header: '', footer: '' },
            blocks: []
        };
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
            // ИЗМЕНЕНИЕ: Ищем тег <img>, а не div с фоном
            const imageElement = contentWrapper.querySelector('.photo-image');
            const frame = contentWrapper.querySelector('.photo-frame-overlay');
            const description = block.querySelector('.image-description');

            blockInfo.data = {};

            if (contentWrapper.style.backgroundColor) {
                blockInfo.data.backgroundColor = contentWrapper.style.backgroundColor;
            }

            // ИЗМЕНЕНИЕ: Получаем src из тега <img>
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

/**
 * Главная функция сохранения проекта.
 */
async function saveProject() {
    const projectName = prompt("プロジェクト名を入力してください:", "無題のドキュメント");
    if (!projectName || projectName.trim() === "") {
        return;
    }

    alert("プロジェクトを保存しています...");

    const templateData = await getCanvasAsJson();
    if (!templateData) {
        alert("保存に失敗しました。コンソールでエラーを確認してください。");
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
        alert("保存に失敗しました。ストレージがいっぱいか、ブラウザが保存をブロックしている可能性があります。");
    }
}

/**
 * Инициализирует функционал сохранения проекта.
 */
export function initProjectSave() {
    const saveProjectBtn = document.getElementById('save-project-btn');
    if (saveProjectBtn) {
        saveProjectBtn.addEventListener('click', saveProject);
    }
}