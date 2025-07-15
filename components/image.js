import { makeInteractive } from '../utils/interactions.js';

/**
 * Создает и добавляет блок с изображением в указанную зону.
 * @param {object} data - Данные изображения {type, value}.
 * @param {HTMLElement} targetArea - Зона, куда добавляется блок.
 */
export function addImageBlock(data, targetArea) {
    const block = document.createElement('div');
    block.className = 'content-block';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    if (data.type === 'color') {
        contentWrapper.style.backgroundColor = data.value;
    } else if (data.type === 'url') {
        const img = document.createElement('img');
        img.src = data.value;
        contentWrapper.appendChild(img);
    }

    block.appendChild(contentWrapper);

    targetArea.innerHTML = '';
    targetArea.style.padding = '0';
    targetArea.style.borderStyle = 'solid';
    targetArea.appendChild(block);

    makeInteractive(block);
}

/**
 * Инициализирует загрузку изображений и делает их перетаскиваемыми.
 */
export function initImageUpload() {
    const imageUploadInput = document.getElementById('image-upload');
    const userImagesContainer = document.getElementById('user-images');

    imageUploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target.result;
                const newImageDiv = document.createElement('div');
                newImageDiv.className = 'image-template';
                newImageDiv.draggable = true;
                newImageDiv.style.backgroundImage = `url(${imageUrl})`;
                newImageDiv.dataset.type = 'content-image-url';
                newImageDiv.dataset.value = imageUrl;

                // Добавляем обработчик dragstart для нового элемента
                newImageDiv.addEventListener('dragstart', (ev) => {
                    ev.dataTransfer.setData('text/plain', newImageDiv.dataset.type);
                    ev.dataTransfer.setData('text/value', newImageDiv.dataset.value);
                });

                userImagesContainer.appendChild(newImageDiv);
            };
            reader.readAsDataURL(file);
        }
    });
}