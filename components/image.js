// /components/image.js

/**
 * Returns an array of image templates for the accordion.
 * @returns {Array<object>}
 */
export function getImageTemplates() {
    return [
        {
            name: 'Color Block',
            data: { type: 'color', value: '#3498db' }
        },
        {
            name: 'Placeholder Image',
            data: { type: 'url', value: 'https://via.placeholder.com/300x150' }
        },
        // Этот шаблон будет инициировать загрузку файла
        {
            name: 'Upload from PC',
            data: { type: 'upload' }
        }
    ];
}

/**
 * Creates and returns an image block element.
 * @param {object} data - Image data {type, value}.
 * @returns {HTMLElement} The created block element.
 */
export function addImageBlock(data) {
    // Если тип 'upload', создаем input для файла и симулируем клик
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
                    // После загрузки файла, мы создаем новый блок уже с типом 'url'
                    // и добавляем его на холст через кастомное событие.
                    const newImageData = { type: 'url', value: event.target.result };
                    document.dispatchEvent(new CustomEvent('addBlock', { 
                        detail: { 
                            createFn: addImageBlock, 
                            data: newImageData 
                        } 
                    }));
                };
                reader.readAsDataURL(file);
            }
            // Удаляем инпут после использования
            fileInput.remove();
        });
        
        document.body.appendChild(fileInput);
        fileInput.click();
        
        // Возвращаем null, так как блок будет создан асинхронно
        return null;
    }

    // Создание обычного блока (цвет или URL)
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

/**
 * Инициализирует загрузку изображений. В этой версии функция пуста,
 * так как вся логика перенесена в addImageBlock.
 * Оставляем ее для консистентности.
 */
export function initImageUpload() {
    // No direct upload functionality needed in the sidebar anymore.
}