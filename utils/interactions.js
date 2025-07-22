// /utils/interactions.js

let onDeselectCallback = null;
export function deselectAllBlocks() {
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
    if (onDeselectCallback) {
        onDeselectCallback();
    }
}

export function makeInteractive(block, canvas, onSelectCallback, _onDeselectCallback) {
    onDeselectCallback = _onDeselectCallback;

    block.addEventListener('mousedown', (e) => {
        if (!e.target.closest('.resize-handle')) {
            deselectAllBlocks();
            block.classList.add('selected');
            if (onSelectCallback) {
                onSelectCallback(block);
            }
        }
    });

    let offsetX, offsetY;
    block.addEventListener('mousedown', (e) => {
        if (e.target.closest('.resize-handle') || e.target.isContentEditable) return;
        
        e.preventDefault();
        offsetX = e.clientX - block.offsetLeft;
        offsetY = e.clientY - block.offsetTop;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    function onMouseMove(e) {
        const padding = 40;
        let newLeft = e.clientX - offsetX;
        let newTop = e.clientY - offsetY;

        if (newLeft < padding) newLeft = padding;
        if (newTop < padding) newTop = padding;
        if (newLeft + block.offsetWidth > canvas.clientWidth - padding) {
            newLeft = canvas.clientWidth - block.offsetWidth - padding;
        }
        if (newTop + block.offsetHeight > canvas.clientHeight - padding) {
            newTop = canvas.clientHeight - block.offsetHeight - padding;
        }
        
        block.style.left = `${newLeft}px`;
        block.style.top = `${newTop}px`;
    }

    function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    }
    
    const deleteBtn = document.createElement('div');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Delete Block';
    // ИЗМЕНЕНИЕ: Добавляем вызов deselectAllBlocks() после удаления блока
    deleteBtn.addEventListener('click', () => {
        block.remove();
        deselectAllBlocks(); // Эта строка вернет сайдбар в главное меню
    });
    block.appendChild(deleteBtn);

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
        const padding = 40;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startWidth, newHeight = startHeight, newLeft = startLeft, newTop = startTop;

        if (handle.classList.contains('se')) { newWidth = startWidth + dx; newHeight = startHeight + dy; } 
        else if (handle.classList.contains('sw')) { newWidth = startWidth - dx; newHeight = startHeight + dy; newLeft = startLeft + dx; } 
        else if (handle.classList.contains('ne')) { newWidth = startWidth + dx; newHeight = startHeight - dy; newTop = startTop + dy; } 
        else { newWidth = startWidth - dx; newHeight = startHeight - dy; newLeft = startLeft + dx; newTop = startTop + dy; }

        if (newLeft < padding) { newWidth += (newLeft - padding); newLeft = padding; }
        if (newTop < padding) { newHeight += (newTop - padding); newTop = padding; }
        if (newLeft + newWidth > canvas.clientWidth - padding) { newWidth = canvas.clientWidth - newLeft - padding; }
        if (newTop + newHeight > canvas.clientHeight - padding) { newHeight = canvas.clientHeight - newTop - padding; }

        if (newWidth > 50) { block.style.width = `${newWidth}px`; block.style.left = `${newLeft}px`; }
        if (newHeight > 50) { block.style.height = `${newHeight}px`; block.style.top = `${newTop}px`; }
    }

    function onResizeEnd() {
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', onResizeEnd);
    }
}