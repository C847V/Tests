// /components/image.js

/**
 * Returns an array of image and color templates.
 * @returns {Array<object>}
 */
export function getImageTemplates() {
    return [
        // Цветные блоки
        {
            name: '背景色 (黄)',
            dataType: 'color-background',
            data: { type: 'color', value: '#fdf7d8' },
            preview: { type: 'color', value: '#fdf7d8' }
        },
        {
            name: '背景色 (青)',
            dataType: 'color-background',
            data: { type: 'color', value: '#e5f4f6' },
            preview: { type: 'color', value: '#e5f4f6' }
        },
        // --- ИЗМЕНЕНИЕ ЗДЕСЬ: Добавлен новый синий цвет ---
        {
            name: '背景色 (水色)',
            dataType: 'color-background',
            data: { type: 'color', value: '#dff1fa' },
            preview: { type: 'color', value: '#dff1fa' }
        },
        // ----------------------------------------------------
        {
            name: '背景色 (ピンク)',
            dataType: 'color-background',
            data: { type: 'color', value: '#fdf2f7' },
            preview: { type: 'color', value: '#fdf2f7' }
        },
        // Шаблоны изображений
        {
            name: '高齢の男性',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/old-man.png' },
            preview: { type: 'url', value: 'assets/image/old-man.png' }
        },
        {
            name: '高齢の女性',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/old-women.png' },
            preview: { type: 'url', value: 'assets/image/old-women.png' }
        },
        {
            name: '若い女性',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/student-girl.jpg' },
            preview: { type: 'url', value: 'assets/image/student-girl.jpg' }
        },
        {
            name: '高齢の男性 (コピー)',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/old-man.png' },
            preview: { type: 'url', value: 'assets/image/old-man.png' }
        },
        {
            name: '高齢の女性 (コピー)',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/old-women.png' },
            preview: { type: 'url', value: 'assets/image/old-women.png' }
        },
        {
            name: '若い女性 (コピー)',
            dataType: 'image',
            data: { type: 'url', value: 'assets/image/student-girl.jpg' },
            preview: { type: 'url', value: 'assets/image/student-girl.jpg' }
        }
    ];
}

/**
 * Populates the given container with a grid of image and color templates.
 * @param {HTMLElement} container - The container element to populate.
 */
export function populateImageTemplates(container) {
    container.innerHTML = '';
    container.className = 'template-list-inner'; 
    
    const gridContainer = document.createElement('div');
    gridContainer.className = 'template-grid';

    const addBtn = document.createElement('div');
    addBtn.className = 'template-grid-item';
    addBtn.id = 'add-photo-btn';
    addBtn.title = 'PCからアップロード';
    addBtn.innerHTML = `
        <img src="assets/icons/plus.svg" class="icon" alt="Add">
        <span class="add-photo-text">写真を追加</span>
    `;
    gridContainer.appendChild(addBtn);

    const templates = getImageTemplates();
    
    const colorTemplates = templates.filter(t => t.dataType === 'color-background');
    const imageTemplates = templates.filter(t => t.dataType === 'image');

    // Сначала картинки
    imageTemplates.forEach(template => {
        const originalIndex = templates.findIndex(t => t === template);
        const item = createTemplateItem(template, originalIndex);
        gridContainer.appendChild(item);
    });

    // Затем разделитель
    const divider = document.createElement('div');
    divider.className = 'grid-divider';
    divider.innerHTML = `<span>背景色</span>`;
    gridContainer.appendChild(divider);

    // В конце цветные блоки
    colorTemplates.forEach(template => {
        const originalIndex = templates.findIndex(t => t === template);
        const item = createTemplateItem(template, originalIndex);
        gridContainer.appendChild(item);
    });

    container.appendChild(gridContainer);

    container.addEventListener('dblclick', (e) => {
        const targetItem = e.target.closest('.template-grid-item');
        if (!targetItem) return;

        if (targetItem.id === 'add-photo-btn') {
            // This logic is now handled by the main editor event listener
            return;
        }

        const templateIndex = targetItem.dataset.templateIndex;
        if (templateIndex) {
            const template = templates[templateIndex];
            if (template) {
                document.dispatchEvent(new CustomEvent('addBlock', { 
                    detail: { 
                        createFn: addImageBlock, 
                        data: { ...template.data, dataType: template.dataType }
                    } 
                }));
            }
        }
    });
}

function createTemplateItem(template, index) {
    const item = document.createElement('div');
    item.className = 'template-grid-item';
    item.title = template.name;
    item.dataset.templateIndex = index;

    if (template.preview.type === 'color') {
        item.style.backgroundColor = template.preview.value;
    } else if (template.preview.type === 'url') {
        item.style.backgroundImage = `url(${template.preview.value})`;
    }
    return item;
}

/**
 * Creates and returns an image block element.
 * @param {object} data - Image data {type, value, dataType}.
 * @returns {HTMLElement|null} The created block element or null for async operations.
 */
export function addImageBlock(data) {
    if (data.type === 'upload') {
        // This case is handled by initImageUpload in editor.js
        return null;
    }

    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'image';
    block.style.height = '200px';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    if (data.dataType === 'color-background') {
        contentWrapper.style.backgroundColor = data.value;
    } else {
        const imageDiv = document.createElement('div');
        imageDiv.className = 'image-container';
        imageDiv.style.backgroundImage = `url(${data.value})`;
        contentWrapper.appendChild(imageDiv);
    }

    block.appendChild(contentWrapper);
    return block;
}

export function initImageUpload(addBlockCallback) {
    const container = document.getElementById('image-templates-container');
    if (container) {
        container.addEventListener('dblclick', (e) => {
            const targetItem = e.target.closest('#add-photo-btn');
            if (!targetItem) return;

            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.style.display = 'none';
            
            fileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (loadEvent) => {
                        const newImageData = { type: 'url', value: loadEvent.target.result, dataType: 'image' };
                        addBlockCallback(addImageBlock, newImageData);
                    };
                    reader.readAsDataURL(file);
                }
                fileInput.remove();
            });
            
            document.body.appendChild(fileInput);
            fileInput.click();
        });
    }
}