// /ui/properties-panels/imagePanel.js

import { getImageTemplates } from '../../components/image.js';
import { getFrameTemplates } from '../../components/frames.js';

// ИЗМЕНЕНИЕ: Мы полностью удалили функции getImageDimensions, syncFrameToImage, и setupFrameSync.

// ИЗМЕНЕНИЕ: Упрощенная функция для обновления или добавления изображения
function updateOrShowImage(block, src, blockId) {
    const contentWrapper = block.querySelector('.content-wrapper');
    let imageElement = contentWrapper.querySelector('.photo-image');

    // Если тега <img> нет, создаем его
    if (!imageElement) {
        imageElement = document.createElement('img');
        imageElement.className = 'photo-image';
        // Не очищаем весь контент, чтобы не потерять рамку/описание
        const frame = contentWrapper.querySelector('.photo-frame-overlay');
        if (frame) {
            contentWrapper.insertBefore(imageElement, frame);
        } else {
            contentWrapper.appendChild(imageElement);
        }
    }
    
    // Просто меняем атрибут src
    imageElement.src = src;
    // Persist in state so re-renders keep the new image
    if (blockId) {
        document.dispatchEvent(new CustomEvent('updateBlockData', {
            detail: { blockId, newData: { imageSrc: src, backgroundColor: null } }
        }));
    }
}


export function createImagePanel(block, blockId) {
    const container = document.createElement('div');
    const contentWrapper = block.querySelector('.content-wrapper');

    // --- Секция 1: Замена изображения ---
    const replaceSection = document.createElement('div');
    replaceSection.className = 'form-group';
    replaceSection.innerHTML = `<h3>画像の差し替え</h3>`;
    const gridContainer = document.createElement('div');
    gridContainer.className = 'template-grid';

    const uploadBtn = document.createElement('div');
    uploadBtn.className = 'template-grid-item';
    uploadBtn.id = 'add-photo-btn';
    uploadBtn.innerHTML = `<img src="assets/icons/plus.svg" class="icon" alt="Add"><span class="add-photo-text">写真を追加</span>`;
    uploadBtn.addEventListener('click', () => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.onchange = e => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = event => {
                    contentWrapper.style.backgroundColor = 'transparent';
                    updateOrShowImage(block, event.target.result, block.dataset.id || blockId);
                };
                reader.readAsDataURL(file);
            }
        };
        fileInput.click();
    });
    gridContainer.appendChild(uploadBtn);

    (async () => {
        const templates = await getImageTemplates();
        templates.filter(t => t.data.imageSrc).forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-grid-item';
            item.style.backgroundImage = `url(${template.data.imageSrc})`;
            item.addEventListener('click', () => {
                contentWrapper.style.backgroundColor = 'transparent';
                updateOrShowImage(block, template.data.imageSrc, blockId);
            });
            gridContainer.appendChild(item);
        });
    })();
    
    replaceSection.appendChild(gridContainer);
    container.appendChild(replaceSection);
    container.appendChild(document.createElement('hr'));

    // --- Секция 2: Цвет фона ---
    const colorSection = document.createElement('div');
    colorSection.className = 'form-group';
    colorSection.innerHTML = `<h3>背景色</h3>`;
    const colorPalette = document.createElement('div');
    colorPalette.className = 'template-selector';
    
    (async () => {
        const templates = await getImageTemplates();
        templates.filter(t => t.data.backgroundColor).forEach(template => {
            const colorOption = document.createElement('div');
            colorOption.className = 'theme-option';
            colorOption.style.backgroundColor = template.data.backgroundColor;
            colorOption.title = template.name;
            colorOption.addEventListener('click', () => {
                // При выборе цвета, удаляем все картинки и рамки
                contentWrapper.innerHTML = '';
                contentWrapper.style.backgroundColor = template.data.backgroundColor;
            });
            colorPalette.appendChild(colorOption);
        });
    })();

    colorSection.appendChild(colorPalette);
    container.appendChild(colorSection);
    container.appendChild(document.createElement('hr'));

    // --- Секция 3: Рамки ---
    const frameSection = document.createElement('div');
    frameSection.className = 'form-group';
    frameSection.innerHTML = `<h3>フォトフレーム</h3>`;
    const frameGrid = document.createElement('div');
    frameGrid.className = 'template-grid';

    const noFrameBtn = document.createElement('div');
    noFrameBtn.className = 'template-grid-item';
    noFrameBtn.title = 'フレームなし';
    noFrameBtn.style.cssText = 'border: 2px dashed #ccc; background-color: #f7f7f7; display: flex; align-items: center; justify-content: center;';
    noFrameBtn.innerHTML = `<span style="font-size: 24px; color: #ccc;">×</span>`;
    noFrameBtn.addEventListener('click', () => {
        const existingFrame = contentWrapper.querySelector('.photo-frame-overlay');
        if (existingFrame) existingFrame.remove();
    });
    frameGrid.appendChild(noFrameBtn);

    getFrameTemplates().forEach(frame => {
        const item = document.createElement('div');
        item.className = 'template-grid-item';
        item.title = frame.name;
        item.style.cssText = `background-image: url(${frame.previewUrl}); background-size: contain; background-repeat: no-repeat; background-position: center;`;
        item.addEventListener('click', () => {
            let frameImg = contentWrapper.querySelector('.photo-frame-overlay');
            if (!frameImg) {
                frameImg = document.createElement('img');
                frameImg.className = 'photo-frame-overlay';
                contentWrapper.appendChild(frameImg);
            }
            frameImg.src = frame.url;
            // Persist frame in state so it survives re-renders
            if (blockId) {
                document.dispatchEvent(new CustomEvent('updateBlockData', {
                    detail: { blockId, newData: { frameSrc: frame.url } }
                }));
            }
            // Ensure the wrapper clips and maintains ratio
            contentWrapper.style.overflow = 'hidden';
            contentWrapper.style.aspectRatio = '4 / 3';
        });
        frameGrid.appendChild(item);
    });

    frameSection.appendChild(frameGrid);
    container.appendChild(frameSection);
    container.appendChild(document.createElement('hr'));

    // --- Секция 4: Описание ---
    const descButton = document.createElement('button');
    descButton.className = 'sidebar-btn secondary';
    descButton.textContent = block.querySelector('.image-description') ? '説明を削除する' : '写真の説明する';
    descButton.addEventListener('click', () => {
        const existingDesc = block.querySelector('.image-description');
        if (existingDesc) {
            existingDesc.remove();
            descButton.textContent = '写真の説明する';
        } else {
            const description = document.createElement('div');
            description.className = 'image-description';
            description.contentEditable = true;
            description.textContent = '説明を入力してください...';
            block.appendChild(description);
            descButton.textContent = '説明を削除する';
        }
    });
    container.appendChild(descButton);
    
    return container;
}