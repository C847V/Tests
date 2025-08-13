// /components/image.js

import { loadJsonTemplates } from '../utils/templateLoader.js';
import { BaseBlock } from './BaseBlock.js';

/**
 * Асинхронно загружает и возвращает шаблоны изображений, используя универсальный загрузчик.
 * @returns {Promise<Array<object>>}
 */
export async function getImageTemplates() {
    return await loadJsonTemplates('templates/elements/image-templates.json');
}

/**
 * Создает и возвращает блок изображения на основе единой структуры данных.
 * @param {object} data - Данные блока.
 * @returns {HTMLElement}
 */
export function addImageBlock(data) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'image';
    // Enforce a unified visual size. Block size can scale via widthClass (full/half) while keeping ratio inside.
    block.style.width = '320px';
    block.style.height = 'auto';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    let backgroundColor = null;
    let imageSrc = null;

    if (data.type && data.value && data.dataType) {
        if (data.dataType === 'color-background' || data.type === 'color') {
            backgroundColor = data.value;
        } else if (data.dataType === 'image' || data.type === 'url') {
            imageSrc = data.value;
        }
    }

    if (data.backgroundColor && !backgroundColor) {
        backgroundColor = data.backgroundColor;
    }
    if (data.imageSrc && !imageSrc) {
        imageSrc = data.imageSrc;
    }

    if (backgroundColor) {
        contentWrapper.style.backgroundColor = backgroundColor;
    }

    if (imageSrc) {
        const imageElement = document.createElement('img');
        imageElement.className = 'photo-image';
        imageElement.src = imageSrc;
        contentWrapper.appendChild(imageElement);
    }
    
    block.appendChild(contentWrapper);

    if (data.frameSrc) {
        const frameImg = document.createElement('img');
        frameImg.className = 'photo-frame-overlay';
        frameImg.src = data.frameSrc;
        contentWrapper.appendChild(frameImg);
    }

    if (data.descriptionHTML) {
        const description = document.createElement('div');
        description.className = 'image-description';
        description.contentEditable = true;
        description.innerHTML = data.descriptionHTML;
        block.appendChild(description);
    }

    if (data.className) {
        block.classList.add(data.className);
    }
    
    return block;
}

/**
 * Инициализирует логику добавления/загрузки изображений в боковой панели.
 * @param {Function} addBlockCallback - Функция для добавления нового блока на холст.
 */
export async function initImageHandling(addBlockCallback) {
    const container = document.getElementById('image-templates-container');
    if (!container) return;

    container.innerHTML = '';
    const gridContainer = document.createElement('div');
    gridContainer.className = 'template-grid';

    const addBtn = document.createElement('div');
    addBtn.className = 'template-grid-item';
    addBtn.id = 'add-photo-btn';
    addBtn.title = 'PCからアップロード';
    addBtn.innerHTML = `<img src="assets/icons/plus.svg" class="icon" alt="Add"><span class="add-photo-text">写真を追加</span>`;
    gridContainer.appendChild(addBtn);

    const templates = await getImageTemplates();
    const imageTemplates = templates.filter(t => t.data.imageSrc);
    const colorTemplates = templates.filter(t => t.data.backgroundColor);

    imageTemplates.forEach(template => {
        const item = document.createElement('div');
        item.className = 'template-grid-item';
        item.title = template.name;
        item.style.cssText = `
            background-image: url(${template.data.imageSrc});
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
        `;
        item.addEventListener('dblclick', () => addBlockCallback('image', template.data));
        gridContainer.appendChild(item);
    });

    const divider = document.createElement('div');
    divider.className = 'grid-divider';
    divider.innerHTML = `<span>背景色</span>`;
    gridContainer.appendChild(divider);

    colorTemplates.forEach(template => {
        const item = document.createElement('div');
        item.className = 'template-grid-item';
        item.title = template.name;
        item.style.backgroundColor = template.data.backgroundColor;
        item.addEventListener('dblclick', () => addBlockCallback('image', template.data));
        gridContainer.appendChild(item);
    });

    container.appendChild(gridContainer);

    addBtn.addEventListener('click', () => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.onchange = (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (loadEvent) => {
                    addBlockCallback('image', { imageSrc: loadEvent.target.result });
                };
                reader.readAsDataURL(file);
            }
        };
        fileInput.click();
    });
}

export class ImageBlock extends BaseBlock {
    renderContent(dataForBlock) {
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';

        const { backgroundColor, imageSrc, frameSrc, descriptionHTML, className } = (dataForBlock || {});

        if (backgroundColor) {
            contentWrapper.style.backgroundColor = backgroundColor;
        }

        if (imageSrc) {
            const imageElement = document.createElement('img');
            imageElement.className = 'photo-image';
            imageElement.src = imageSrc;
            // Fit entire image inside the fixed-ratio wrapper
            imageElement.style.width = '100%';
            imageElement.style.height = '100%';
            imageElement.style.objectFit = 'contain';
            contentWrapper.appendChild(imageElement);
        }

        // Always keep a frame element present; hide it if src is not set
        const frameImg = document.createElement('img');
        frameImg.className = 'photo-frame-overlay';
        if (frameSrc) frameImg.src = frameSrc; else frameImg.style.display = 'none';
        frameImg.style.position = 'absolute';
        frameImg.style.top = '0';
        frameImg.style.left = '0';
        frameImg.style.width = '100%';
        frameImg.style.height = '100%';
        frameImg.style.pointerEvents = 'none';
        contentWrapper.appendChild(frameImg);

        if (descriptionHTML) {
            const description = document.createElement('div');
            description.className = 'image-description';
            description.contentEditable = true;
            description.innerHTML = descriptionHTML;
            contentWrapper.appendChild(description);
        }

        if (className) {
            contentWrapper.classList.add(className);
        }

        return contentWrapper;
    }
}