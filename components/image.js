import { makeInteractive } from '../utils/interactions.js';

export function getImageTemplates() {
    return [
        { name: 'Color Block', data: { type: 'color', value: '#3498db' } },
        { name: 'Placeholder Image', data: { type: 'url', value: 'https://via.placeholder.com/300x150' } }
    ];
}

export function addImageBlock(data) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'image';
    block.style.height = '200px';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    if (data.type === 'color') {
        contentWrapper.style.backgroundColor = data.value;
    } else if (data.type === 'url') {
        const imageDiv = document.createElement('div');
        imageDiv.className = 'image-container';
        imageDiv.style.backgroundImage = `url(${data.value})`;
        contentWrapper.appendChild(imageDiv);
    }

    block.appendChild(contentWrapper);
    return block;
}

export function initImageUpload(addBlockCallback) {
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
                newImageDiv.style.backgroundImage = `url(${imageUrl})`;
                newImageDiv.title = "Double-click to add this image";
                
                // ИСПРАВЛЕНО: Корректно вызываем колбэк для добавления на холст
                newImageDiv.addEventListener('dblclick', () => {
                    addBlockCallback(addImageBlock, { type: 'url', value: imageUrl });
                });

                userImagesContainer.appendChild(newImageDiv);
            };
            reader.readAsDataURL(file);
        }
    });
}