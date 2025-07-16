export function deselectAllBlocks() {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
}

/**
 * Creates a toolbar for an image block.
 * @param {HTMLElement} block - The image block element.
 */
function createImageToolbar(block) {
    const toolbar = document.createElement('div');
    toolbar.className = 'image-toolbar';

    // Border selection
    const borderSelect = document.createElement('select');
    borderSelect.className = 'toolbar-select';
    
    // ИЗМЕНЕНО: Обновленный список рамок
    const borders = {
        'No Border': '',
        'Solid Black': 'border-solid',
        'Dashed Gray': 'border-dashed',
        'Groove': 'border-groove',
        'Solid Blue': 'border-blue',
        'Solid Red': 'border-red',
        'Solid Green': 'border-green'
    };

    for (const name in borders) {
        const option = document.createElement('option');
        option.value = borders[name];
        option.textContent = name;
        borderSelect.appendChild(option);
    }
    borderSelect.addEventListener('change', (e) => {
        // Сначала удаляем все возможные классы рамок
        Object.values(borders).forEach(cls => {
            if (cls) block.classList.remove(cls);
        });
        // Затем добавляем новый, если он не пустой
        if (e.target.value) {
            block.classList.add(e.target.value);
        }
    });

    // Add/Remove Description button
    const descButton = document.createElement('button');
    descButton.className = 'toolbar-btn';
    descButton.textContent = 'Add Description';
    
    descButton.addEventListener('click', () => {
        const existingDesc = block.querySelector('.image-description');
        if (existingDesc) {
            existingDesc.remove();
            descButton.textContent = 'Add Description';
        } else {
            const description = document.createElement('div');
            description.className = 'image-description';
            description.contentEditable = true;
            description.textContent = 'Enter description...';

            description.addEventListener('input', (e) => {
                if (e.target.textContent.length > 30) {
                    e.target.textContent = e.target.textContent.substring(0, 30);
                    const range = document.createRange();
                    const sel = window.getSelection();
                    range.selectNodeContents(e.target);
                    range.collapse(false);
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            });
            
            block.appendChild(description);
            descButton.textContent = 'Remove Description';
        }
    });

    toolbar.appendChild(borderSelect);
    toolbar.appendChild(descButton);
    return toolbar;
}

export function makeInteractive(block, canvas) {
    // --- Selection ---
    block.addEventListener('mousedown', (e) => {
        if (!e.target.closest('.resize-handle, .image-toolbar')) {
            deselectAllBlocks();
            block.classList.add('selected');
        }
    });

    // --- Drag and Drop ---
    let offsetX, offsetY;
    block.addEventListener('mousedown', (e) => {
        if (e.target.closest('.resize-handle, .image-toolbar') || e.target.isContentEditable) return;
        
        e.preventDefault();
        offsetX = e.clientX - block.offsetLeft;
        offsetY = e.clientY - block.offsetTop;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    function onMouseMove(e) {
        let newLeft = e.clientX - offsetX;
        let newTop = e.clientY - offsetY;
        if (newLeft < 0) newLeft = 0;
        if (newTop < 0) newTop = 0;
        if (newLeft + block.offsetWidth > canvas.clientWidth) newLeft = canvas.clientWidth - block.offsetWidth;
        if (newTop + block.offsetHeight > canvas.clientHeight) newTop = canvas.clientHeight - block.offsetHeight;
        block.style.left = `${newLeft}px`;
        block.style.top = `${newTop}px`;
    }

    function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    }
    
    // --- Controls ---
    const deleteBtn = document.createElement('div');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Delete Block';
    deleteBtn.addEventListener('click', () => block.remove());
    block.appendChild(deleteBtn);

    if (block.dataset.type === 'image') {
        const toolbar = createImageToolbar(block);
        block.appendChild(toolbar);
    }

    const handles = ['nw', 'ne', 'sw', 'se'];
    handles.forEach(handleName => {
        const handle = document.createElement('div');
        handle.classList.add('resize-handle', handleName);
        block.appendChild(handle);
        addResizeListener(handle, block, canvas);
    });
}

function addResizeListener(handle, block, canvas) {
    let startX, startY, startWidth, startHeight, startLeft, startTop;
    handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startX = e.clientX;
        startY = e.clientY;
        startWidth = block.offsetWidth;
        startHeight = block.offsetHeight;
        startLeft = block.offsetLeft;
        startTop = block.offsetTop;
        document.addEventListener('mousemove', onResize);
        document.addEventListener('mouseup', onResizeEnd);
    });

    function onResize(e) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startWidth, newHeight = startHeight, newLeft = startLeft, newTop = startTop;

        if (handle.classList.contains('se')) { newWidth = startWidth + dx; newHeight = startHeight + dy; } 
        else if (handle.classList.contains('sw')) { newWidth = startWidth - dx; newHeight = startHeight + dy; newLeft = startLeft + dx; } 
        else if (handle.classList.contains('ne')) { newWidth = startWidth + dx; newHeight = startHeight - dy; newTop = startTop + dy; } 
        else { newWidth = startWidth - dx; newHeight = startHeight - dy; newLeft = startLeft + dx; newTop = startTop + dy; }

        if (newLeft < 0) { newWidth += newLeft; newLeft = 0; }
        if (newTop < 0) { newHeight += newTop; newTop = 0; }
        if (newLeft + newWidth > canvas.clientWidth) { newWidth = canvas.clientWidth - newLeft; }
        if (newTop + newHeight > canvas.clientHeight) { newHeight = canvas.clientHeight - newTop; }

        if (newWidth > 50) { block.style.width = `${newWidth}px`; block.style.left = `${newLeft}px`; }
        if (newHeight > 50) { block.style.height = `${newHeight}px`; block.style.top = `${newTop}px`; }
    }

    function onResizeEnd() {
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', onResizeEnd);
    }
}