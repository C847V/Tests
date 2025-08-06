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
        const canvasStyle = window.getComputedStyle(canvas);
        const paddingLeft = parseFloat(canvasStyle.paddingLeft);
        const paddingTop = parseFloat(canvasStyle.paddingTop);
        const paddingRight = parseFloat(canvasStyle.paddingRight);
        const paddingBottom = parseFloat(canvasStyle.paddingBottom);

        let newLeft = e.clientX - offsetX;
        let newTop = e.clientY - offsetY;

        const minX = paddingLeft;
        const maxX = canvas.clientWidth - block.offsetWidth - paddingRight;
        const minY = paddingTop;
        const maxY = canvas.clientHeight - block.offsetHeight - paddingBottom;

        newTop = Math.max(minY, Math.min(newTop, maxY));
        
        block.style.top = `${newTop}px`;

        if (!block.classList.contains('full-width')) {
            newLeft = Math.max(minX, Math.min(newLeft, maxX));
            block.style.left = `${newLeft}px`;
        }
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
            document.dispatchEvent(new CustomEvent('blockCountChanged'));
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
    
    // ИЗМЕНЕНИЕ: Задаем стандартное соотношение сторон
    const aspectRatio = 4 / 3;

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
        const isFullWidth = block.classList.contains('full-width');
        // ИЗМЕНЕНИЕ: Проверяем, является ли блок изображением
        const isImageBlock = block.dataset.type === 'image';
        
        const canvasStyle = window.getComputedStyle(canvas);
        const paddingLeft = parseFloat(canvasStyle.paddingLeft);
        const paddingTop = parseFloat(canvasStyle.paddingTop);
        const paddingRight = parseFloat(canvasStyle.paddingRight);
        const paddingBottom = parseFloat(canvasStyle.paddingBottom);

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startWidth, newHeight = startHeight, newLeft = startLeft, newTop = startTop;

        if (handle.classList.contains('se')) {
            if (!isFullWidth) newWidth = startWidth + dx;
            newHeight = startHeight + dy;
            // ИЗМЕНЕНИЕ: Корректируем высоту, если это блок изображения
            if (isImageBlock && !isFullWidth) newHeight = newWidth / aspectRatio;
        } 
        else if (handle.classList.contains('sw')) {
            if (!isFullWidth) { newWidth = startWidth - dx; newLeft = startLeft + dx; }
            newHeight = startHeight + dy;
            // ИЗМЕНЕНИЕ: Корректируем высоту, если это блок изображения
            if (isImageBlock && !isFullWidth) newHeight = newWidth / aspectRatio;
        } 
        else if (handle.classList.contains('ne')) {
            if (!isFullWidth) newWidth = startWidth + dx;
            newHeight = startHeight - dy; newTop = startTop + dy;
            // ИЗМЕНЕНИЕ: Корректируем высоту, если это блок изображения
            if (isImageBlock && !isFullWidth) newHeight = newWidth / aspectRatio;
        } 
        else { // nw
            if (!isFullWidth) { newWidth = startWidth - dx; newLeft = startLeft + dx; }
            newHeight = startHeight - dy; newTop = startTop + dy;
            // ИЗМЕНЕНИЕ: Корректируем высоту, если это блок изображения
            if (isImageBlock && !isFullWidth) newHeight = newWidth / aspectRatio;
        }

        const minX = paddingLeft;
        const minY = paddingTop;
        const maxX = canvas.clientWidth - paddingRight;
        const maxY = canvas.clientHeight - paddingBottom;

        if (newLeft < minX) { newWidth -= (minX - newLeft); newLeft = minX; }
        if (newTop < minY) { newHeight -= (minY - newTop); newTop = minY; }
        if (newLeft + newWidth > maxX) { newWidth = maxX - newLeft; }
        if (newTop + newHeight > maxY) { newHeight = maxY - newTop; }

        if (newWidth > 50 && !isFullWidth) { block.style.width = `${newWidth}px`; block.style.left = `${newLeft}px`; }
        if (newHeight > 50) { block.style.height = `${newHeight}px`; block.style.top = `${newTop}px`; }
    }

    function onResizeEnd() {
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', onResizeEnd);
    }
}