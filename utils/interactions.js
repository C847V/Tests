// /utils/interactions.js

let activeBlock = null;
let onDeselectCallback = null;

export function deselectAllBlocks() {
    if (activeBlock) {
        activeBlock.classList.remove('selected');
        activeBlock = null;
    }
    document.querySelectorAll('.content-block.selected').forEach(block => {
        block.classList.remove('selected');
    });
    if (onDeselectCallback) {
        onDeselectCallback();
    }
}

export function makeInteractive(block, canvas, onSelectCallback, _onDeselectCallback) {
    onDeselectCallback = _onDeselectCallback;
    let offsetX, offsetY;

    const mouseDownHandler = (e) => {
        if (activeBlock !== block) {
            deselectAllBlocks();
            block.classList.add('selected');
            activeBlock = block;
            if (onSelectCallback) {
                onSelectCallback(block);
            }
        }

        const isResizeHandle = e.target.closest('.resize-handle');
        const isDeleteBtn = e.target.closest('.delete-btn');
        const isEditable = e.target.isContentEditable;

        if (isResizeHandle || isDeleteBtn || isEditable) {
            return;
        }
        
        e.preventDefault();
        
        offsetX = e.clientX - block.offsetLeft;
        offsetY = e.clientY - block.offsetTop;

        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    };

    const mouseMoveHandler = (e) => {
        const padding = 30; // Ограничитель в 30px
        let newLeft = e.clientX - offsetX;
        let newTop = e.clientY - offsetY;

        // Ограничение перемещения с учетом padding
        newLeft = Math.max(padding, Math.min(newLeft, canvas.clientWidth - block.offsetWidth - padding));
        newTop = Math.max(padding, Math.min(newTop, canvas.clientHeight - block.offsetHeight - padding));
        
        // *** ИЗМЕНЕНИЕ: ***
        // Не устанавливаем left, если у блока есть класс full-width,
        // так как его позиция по горизонтали управляется только CSS.
        if (!block.classList.contains('full-width')) {
            block.style.left = `${newLeft}px`;
        }
        block.style.top = `${newTop}px`;
    };

    const mouseUpHandler = () => {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
    };

    block.addEventListener('mousedown', mouseDownHandler);
    
    if (!block.querySelector('.delete-btn')) {
        const deleteBtn = document.createElement('div');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '×';
        deleteBtn.title = 'Delete Block';
        deleteBtn.addEventListener('mousedown', e => e.stopPropagation());
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            block.remove();
            deselectAllBlocks();
        });
        block.appendChild(deleteBtn);
    }

    if (!block.querySelector('.resize-handle')) {
        const handles = ['nw', 'ne', 'sw', 'se'];
        handles.forEach(handleName => {
            const handle = document.createElement('div');
            handle.classList.add('resize-handle', handleName);
            block.appendChild(handle);
            addResizeListener(handle, block, canvas);
        });
    }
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
        const padding = 30; // Ограничитель в 30px
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startWidth, newHeight = startHeight, newLeft = startLeft, newTop = startTop;

        if (handle.classList.contains('se')) { newWidth = startWidth + dx; newHeight = startHeight + dy; } 
        else if (handle.classList.contains('sw')) { newWidth = startWidth - dx; newHeight = startHeight + dy; newLeft = startLeft + dx; } 
        else if (handle.classList.contains('ne')) { newWidth = startWidth + dx; newHeight = startHeight - dy; newTop = startTop + dy; } 
        else { newWidth = startWidth - dx; newHeight = startHeight - dy; newLeft = startLeft + dx; newTop = startTop + dy; }

        // Ограничения с учетом padding
        newLeft = Math.max(padding, newLeft);
        newTop = Math.max(padding, newTop);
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