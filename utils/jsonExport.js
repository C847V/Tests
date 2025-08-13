// /utils/jsonExport.js

/**
 * Scans the canvas and exports its current state as a downloadable JSON file.
 * This function can handle both pre-made templates and content on a blank canvas.
 */
function exportCanvasAsJson() {
    const canvas = document.getElementById('canvas');
    // Ищем любой элемент шаблона по его ID (который должен заканчиваться на "-filled")
    const templateRoot = canvas.querySelector('[id$="-filled"]');

    let finalJson;
    let blockContainer; // Элемент, в котором находятся блоки контента

    if (templateRoot) {
        // --- СЦЕНАРИЙ 1: Шаблон уже загружен ---
        
        blockContainer = canvas.querySelector('.tpl-article');
        if (!blockContainer) {
            alert("Не удалось найти контейнер контента (<article>) в шаблоне.");
            return;
        }

        finalJson = {
            name: `カスタム (${templateRoot.id.replace('-filled', '')})`,
            structure: {
                root_start: templateRoot.outerHTML.split(templateRoot.innerHTML)[0],
                header: templateRoot.querySelector('header')?.outerHTML || '',
                footer: templateRoot.querySelector('footer')?.outerHTML || '',
                root_end: '</div>'
            },
            blocks: []
        };

    } else {
        // --- СЦЕНАРИЙ 2: Пустой лист с контентом ---

        blockContainer = canvas; // Блоки находятся прямо на холсте

        finalJson = {
            name: `カスタム (白紙)`, // "Custom (Blank Sheet)"
            // Создаем минимальную структуру, которую поймет наш template.js
            structure: {
                header: '',
                footer: ''
            },
            blocks: []
        };
    }

    // --- ОБЩАЯ ЛОГИКА: Сбор информации о блоках ---
    const blocks = blockContainer.querySelectorAll('.content-block');
    blocks.forEach(block => {
        const blockInfo = {
            // Определяем тип блока по его data-атрибуту
            type: block.dataset.type === 'image' ? 'imageBlock' : 'textBlock',
            position: {
                top: block.style.top,
                left: block.style.left,
            },
            size: {
                width: block.style.width,
                height: block.style.height,
            },
            data: {}
        };

        const contentWrapper = block.querySelector('.content-wrapper');
        if (block.dataset.type === 'image') {
            const imageContainer = block.querySelector('.image-container');
            if (imageContainer && imageContainer.style.backgroundImage) {
                const urlMatch = imageContainer.style.backgroundImage.match(/url\("?(.+?)"?\)/);
                blockInfo.data = {
                    type: 'url',
                    value: urlMatch ? urlMatch[1] : '',
                    dataType: 'image'
                };
            } else if (contentWrapper.style.backgroundColor) {
                blockInfo.data = {
                    type: 'color',
                    value: contentWrapper.style.backgroundColor,
                    dataType: 'color-background'
                };
            }
        } else {
            // Для всех остальных блоков (text, chart, info) сохраняем их HTML
            blockInfo.data = {
                tag: 'div',
                content: contentWrapper.innerHTML
            };
        }

        finalJson.blocks.push(blockInfo);
    });

    // --- ОБЩАЯ ЛОГИКА: Создание и скачивание файла ---
    const newTemplateId = `custom-${Date.now()}`;
    const exportObject = { [newTemplateId]: finalJson };
    
    const jsonString = JSON.stringify(exportObject, null, 4);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    saveAs(blob, `${newTemplateId}.json`);
}

/**
 * Initializes the JSON export functionality by attaching an event listener.
 */
export function initJsonExport() {
    const exportJsonBtn = document.getElementById('export-json');
    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', exportCanvasAsJson);
    }
}