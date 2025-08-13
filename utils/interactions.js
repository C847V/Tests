// /utils/interactions.js (Финальная, стабильная и быстрая версия)

let activeBlock = null;

function deselectAllBlocks() {
    if (activeBlock) {
        activeBlock.classList.remove('selected');
    }
    activeBlock = null;
}

export function makeInteractive(block, canvas, onSelectCallback, onDeselectCallback) {
    let offsetX, offsetY;
    let startLeft = 0, startTop = 0;
    let blockSize = { width: 0, height: 0 };
    let canvasPadding = { left: 0, top: 0, right: 0, bottom: 0 };
    let canvasSize = { width: 0, height: 0 };
    let isDragging = false;
    let rafId = null;
    let pendingDelta = { x: 0, y: 0 };
    let appliedDelta = { x: 0, y: 0 };
    let downX = 0, downY = 0, moved = false;

    const applyTransform = () => {
        rafId = null;
        appliedDelta.x = pendingDelta.x;
        appliedDelta.y = pendingDelta.y;
        if (appliedDelta.x === 0 && appliedDelta.y === 0) {
            block.style.transform = '';
        } else {
            block.style.transform = `translate3d(${appliedDelta.x}px, ${appliedDelta.y}px, 0)`;
        }
    };

    const scheduleApply = () => {
        if (rafId == null) rafId = requestAnimationFrame(applyTransform);
    };

    const tryFocusContentEditable = (target) => {
        const editable = (target && target.isContentEditable) ? target : block.querySelector('.content-wrapper [contenteditable="true"]');
        if (editable) {
            editable.focus();
            const selection = window.getSelection();
            selection.removeAllRanges();
            const range = document.createRange();
            range.selectNodeContents(editable);
            range.collapse(false);
            selection.addRange(range);
        }
    };

    const mouseDownHandler = (e) => {
        if (e.target.closest('.resize-handle') || e.target.closest('.delete-btn')) {
            return;
        }
        const clickedEditable = e.target && e.target.isContentEditable;
        if (clickedEditable) {
            if (activeBlock !== block) {
                deselectAllBlocks();
                block.classList.add('selected');
                activeBlock = block;
                if (onSelectCallback) onSelectCallback(block);
            }
            tryFocusContentEditable(e.target);
            return;
        }

        e.preventDefault();

        if (activeBlock !== block) {
            deselectAllBlocks();
            block.classList.add('selected');
            activeBlock = block;
            if (onSelectCallback) onSelectCallback(block);
        }

        const cs = window.getComputedStyle(canvas);
        canvasPadding.left = parseFloat(cs.paddingLeft) || 0;
        canvasPadding.top = parseFloat(cs.paddingTop) || 0;
        canvasPadding.right = parseFloat(cs.paddingRight) || 0;
        canvasPadding.bottom = parseFloat(cs.paddingBottom) || 0;
        canvasSize.width = canvas.clientWidth;
        canvasSize.height = canvas.clientHeight;

        blockSize.width = block.offsetWidth;
        blockSize.height = block.offsetHeight;

        startLeft = block.offsetLeft;
        startTop = block.offsetTop;
        offsetX = e.clientX - startLeft;
        offsetY = e.clientY - startTop;
        downX = e.clientX;
        downY = e.clientY;
        moved = false;
        pendingDelta = { x: 0, y: 0 };
        appliedDelta = { x: 0, y: 0 };
        isDragging = true;
        block.classList.add('dragging');

        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    };

    const mouseMoveHandler = (e) => {
        if (!isDragging) return;
        const dxFromDown = e.clientX - downX;
        const dyFromDown = e.clientY - downY;
        if (!moved && (Math.abs(dxFromDown) > 3 || Math.abs(dyFromDown) > 3)) moved = true;

        const isFullWidth = block.classList.contains('full-width');

        let newLeft = e.clientX - offsetX;
        let newTop = e.clientY - offsetY;

        const minX = canvasPadding.left;
        const maxX = canvasSize.width - blockSize.width - canvasPadding.right;
        const minY = canvasPadding.top;
        const maxY = canvasSize.height - blockSize.height - canvasPadding.bottom;

        if (!isFullWidth) newLeft = Math.max(minX, Math.min(newLeft, maxX));
        newTop = Math.max(minY, Math.min(newTop, maxY));

        pendingDelta.x = isFullWidth ? 0 : (newLeft - startLeft);
        pendingDelta.y = (newTop - startTop);
        scheduleApply();
    };

    const mouseUpHandler = (e) => {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);

        if (!moved) {
            tryFocusContentEditable(e.target);
        }

        isDragging = false;
        block.classList.remove('dragging');
        if (rafId != null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }

        if (!moved) return;

        const finalLeft = startLeft + appliedDelta.x;
        const finalTop = startTop + appliedDelta.y;
        block.style.transform = '';
        block.style.top = `${finalTop}px`;
        if (!block.classList.contains('full-width')) {
            block.style.left = `${finalLeft}px`;
        }

        document.dispatchEvent(new CustomEvent('updateBlockPosition', {
            detail: {
                blockId: block.id,
                newPosition: { top: block.style.top, left: block.style.left }
            }
        }));
    };

    block.addEventListener('mousedown', mouseDownHandler);
    
    const clickOutsideHandler = (e) => {
        if (!e.target.closest('.content-block') && !e.target.closest('.sidebar')) {
            deselectAllBlocks();
            if (onDeselectCallback) onDeselectCallback();
        }
    };
    
    document.removeEventListener('mousedown', clickOutsideHandler);
    document.addEventListener('mousedown', clickOutsideHandler);

    if (!block.querySelector('.delete-btn')) {
        const deleteBtn = document.createElement('div');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('mousedown', e => e.stopPropagation());
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.dispatchEvent(new CustomEvent('deleteBlockRequest', { detail: { blockId: block.id } }));
        });
        block.appendChild(deleteBtn);
    }

    // --- НАЧАЛО ИЗМЕНЕНИЙ: Создаем все 8 маркеров ---
    if (!block.querySelector('.resize-handle')) {
        ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'].forEach(handleName => {
            const handle = document.createElement('div');
            handle.classList.add('resize-handle', handleName);
            block.appendChild(handle);
            addResizeListener(handle, block, canvas);
        });
    }
    // --- КОНЕЦ ИЗМЕНЕНИЙ ---
}

function addResizeListener(handle, block, canvas) {
    let startX, startY, startWidth, startHeight, startLeft, startTop;
    let rafId = null;
    let pending = null;
    let bounds = null;

    const applyResize = () => {
        rafId = null;
        if (!pending) return;
        const { width, height, left, top } = pending;
        if (width != null) block.style.width = `${width}px`;
        if (height != null) block.style.height = `${height}px`;
        if (left != null) block.style.left = `${left}px`;
        if (top != null) block.style.top = `${top}px`;
        pending = null;
    };

    handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startX = e.clientX;
        startY = e.clientY;
        startWidth = block.offsetWidth;
        startHeight = block.offsetHeight;
        startLeft = block.offsetLeft;
        startTop = block.offsetTop;
        const cs = window.getComputedStyle(canvas);
        bounds = {
            minX: parseFloat(cs.paddingLeft) || 0,
            minY: parseFloat(cs.paddingTop) || 0,
            maxX: canvas.clientWidth - (parseFloat(cs.paddingRight) || 0),
            maxY: canvas.clientHeight - (parseFloat(cs.paddingBottom) || 0)
        };
        document.addEventListener('mousemove', onResize);
        document.addEventListener('mouseup', onResizeEnd);
    });

    function onResize(e) {
        const isFullWidth = block.classList.contains('full-width');
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        let newWidth = startWidth, newHeight = startHeight, newLeft = startLeft, newTop = startTop;

        // --- НАЧАЛО ИЗМЕНЕНИЙ: Добавляем логику для всех 8 маркеров ---
        if (handle.classList.contains('s')) {
            newHeight = startHeight + dy;
        } else if (handle.classList.contains('n')) {
            newHeight = startHeight - dy; newTop = startTop + dy;
        } else if (handle.classList.contains('e')) {
            if (!isFullWidth) newWidth = startWidth + dx;
        } else if (handle.classList.contains('w')) {
            if (!isFullWidth) { newWidth = startWidth - dx; newLeft = startLeft + dx; }
        } else if (handle.classList.contains('se')) {
            if (!isFullWidth) newWidth = startWidth + dx;
            newHeight = startHeight + dy;
        } else if (handle.classList.contains('sw')) {
            if (!isFullWidth) { newWidth = startWidth - dx; newLeft = startLeft + dx; }
            newHeight = startHeight + dy;
        } else if (handle.classList.contains('ne')) {
            if (!isFullWidth) newWidth = startWidth + dx;
            newHeight = startHeight - dy; newTop = startTop + dy;
        } else { // nw
            if (!isFullWidth) { newWidth = startWidth - dx; newLeft = startLeft + dx; }
            newHeight = startHeight - dy; newTop = startTop + dy;
        }
        // --- КОНЕЦ ИЗМЕНЕНИЙ ---

        if (newLeft < bounds.minX) { newWidth -= (bounds.minX - newLeft); newLeft = bounds.minX; }
        if (newTop < bounds.minY) { newHeight -= (bounds.minY - newTop); newTop = bounds.minY; }
        if (newLeft + newWidth > bounds.maxX) { newWidth = bounds.maxX - newLeft; }
        if (newTop + newHeight > bounds.maxY) { newHeight = bounds.maxY - newTop; }
        if (newWidth > 50 && !isFullWidth) {
            pending = pending || {};
            pending.width = newWidth; pending.left = newLeft;
        }
        if (newHeight > 50) {
            pending = pending || {};
            pending.height = newHeight; pending.top = newTop;
        }
        if (rafId == null) rafId = requestAnimationFrame(applyResize);
    }

    function onResizeEnd() {
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', onResizeEnd);

        document.dispatchEvent(new CustomEvent('updateBlockPosition', {
            detail: {
                blockId: block.id,
                newPosition: { top: block.style.top, left: block.style.left },
                newSize: { width: block.style.width, height: block.style.height }
            }
        }));
    }
}