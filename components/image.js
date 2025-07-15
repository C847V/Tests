import { makeInteractive } from '../utils/interactions.js';

/**
 * Возвращает массив с шаблонами изображений для аккордеона.
 * @returns {Array<object>}
 */
export function getImageTemplates() {
    return [
        {
            name: 'Цветной блок',
            data: { type: 'color', value: '#3498db' }
        },
        {
            name: 'Загрузить с ПК',
            data: { type: 'upload' }
        }
    ];
}

/**
 * Создает и добавляет блок с изображением в указанную зону.
 * @param {object} data - Данные изображения {type, value}.
 * @param {HTMLElement} targetArea - Зона, куда добавляется блок.
 */
export function addImageBlock(data, targetArea) {
    if (data.type === 'upload') {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    addImageBlock({ type: 'url', value: event.target.result }, targetArea);
                };
                reader.readAsDataURL(file);
            }
        });
        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
        return;
    }

    const block = document.createElement('div');
    block.className = 'content-block is-image'; // ИЗМЕНЕНО: Добавлен класс для стилизации

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    if (data.type === 'color') {
        contentWrapper.style.backgroundColor = data.value;
        block.classList.add('has-bg-color');
    } else if (data.type === 'url') {
        const img = document.createElement('img');
        img.src = data.value;
        contentWrapper.appendChild(img);
    }

    block.appendChild(contentWrapper);

    targetArea.innerHTML = '';
    targetArea.classList.add('has-content');
    targetArea.appendChild(block);

    makeInteractive(block);
}

/**
 * Инициализирует загрузку изображений из сайдбара (для раздела "Ваши медиа").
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
                newImageDiv.dataset.type = 'content-image';
                newImageDiv.dataset.template = JSON.stringify({ type: 'url', value: imageUrl });

                userImagesContainer.appendChild(newImageDiv);
            };
            reader.readAsDataURL(file);
        }
    });
}