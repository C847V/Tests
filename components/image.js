// /components/image.js

/**
 * Returns an array of image templates with preview data.
 * @returns {Array<object>}
 */
export function getImageTemplates() {
    // ИЗМЕНЕНИЕ: Добавлены 3 скопированных шаблона для теста (всего 6)
    return [
        {
            name: '高齢の男性',
            data: { type: 'url', value: 'assets/image/old-man.png' },
            preview: { type: 'url', value: 'assets/image/old-man.png' }
        },
        {
            name: '高齢の女性',
            data: { type: 'url', value: 'assets/image/old-women.png' },
            preview: { type: 'url', value: 'assets/image/old-women.png' }
        },
        {
            name: '若い女性',
            data: { type: 'url', value: 'assets/image/student-girl.jpg' },
            preview: { type: 'url', value: 'assets/image/student-girl.jpg' }
        },
        // --- Копии для теста ---
        {
            name: '高齢の男性 (コピー)',
            data: { type: 'url', value: 'assets/image/old-man.png' },
            preview: { type: 'url', value: 'assets/image/old-man.png' }
        },
        {
            name: '高齢の女性 (コピー)',
            data: { type: 'url', value: 'assets/image/old-women.png' },
            preview: { type: 'url', value: 'assets/image/old-women.png' }
        },
        {
            name: '若い女性 (コピー)',
            data: { type: 'url', value: 'assets/image/student-girl.jpg' },
            preview: { type: 'url', value: 'assets/image/student-girl.jpg' }
        }
    ];
}

/**
 * Populates the given container with a grid of image templates.
 * @param {HTMLElement} container - The container element to populate.
 */
export function populateImageTemplates(container) {
    container.innerHTML = '';
    container.className = 'template-list template-grid';

    const addBtn = document.createElement('div');
    addBtn.className = 'template-grid-item';
    addBtn.id = 'add-photo-btn';
    addBtn.title = 'PCからアップロード';
    addBtn.innerHTML = `
        <img src="assets/icons/plus.svg" class="icon" alt="Add">
        <span class="add-photo-text">写真を追加</span>
    `;
    addBtn.addEventListener('dblclick', () => {
        addImageBlock({ type: 'upload' });
    });
    container.appendChild(addBtn);

    const templates = getImageTemplates();
    templates.forEach(template => {
        const item = document.createElement('div');
        item.className = 'template-grid-item';
        item.title = template.name;

        if (template.preview.type === 'color') {
            item.style.backgroundColor = template.preview.value;
        } else if (template.preview.type === 'url') {
            item.style.backgroundImage = `url(${template.preview.value})`;
        }

        item.addEventListener('dblclick', () => {
            document.dispatchEvent(new CustomEvent('addBlock', { 
                detail: { 
                    createFn: addImageBlock, 
                    data: template.data 
                } 
            }));
        });

        container.appendChild(item);
    });
}


/**
 * Creates and returns an image block element.
 * @param {object} data - Image data {type, value}.
 * @returns {HTMLElement|null} The created block element or null for async operations.
 */
export function addImageBlock(data) {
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
            fileInput.remove();
        });
        
        document.body.appendChild(fileInput);
        fileInput.click();
        
        return null;
    }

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

export function initImageUpload() {
    // Logic is now handled within addImageBlock and populateImageTemplates.
}