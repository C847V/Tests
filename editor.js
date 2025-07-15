import { createFullWidthLayout, createHalfWidthLayout } from './components/content.js';
import { addTextBlock } from './components/text.js';
import { addImageBlock, initImageUpload } from './components/image.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    // Инициализация всех модулей
    initTemplateManager();
    initExportManager(canvas);
    initImageUpload();

    // --- Централизованная логика Drag & Drop ---

    // Устанавливаем данные для перетаскивания для всех элементов в сайдбаре
    document.querySelectorAll('.sidebar [draggable="true"]').forEach(item => {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', item.dataset.type);
            if (item.dataset.value) {
                e.dataTransfer.setData('text/value', item.dataset.value);
            }
        });
    });

    // Используем делегирование событий для обработки всех drop-зон на холсте
    canvas.addEventListener('dragover', (e) => {
        const dropArea = e.target.closest('.drop-area');
        if (dropArea) {
            e.preventDefault();
            dropArea.classList.add('drag-over');
        }
    });

    canvas.addEventListener('dragleave', (e) => {
        const dropArea = e.target.closest('.drop-area');
        if (dropArea) {
            dropArea.classList.remove('drag-over');
        }
    });

    canvas.addEventListener('drop', (e) => {
        e.preventDefault();
        const dropArea = e.target.closest('.drop-area');
        if (dropArea) {
            dropArea.classList.remove('drag-over');
            handleDrop(e, dropArea);
        }
    });

    // Главный обработчик сброса элемента
    function handleDrop(e, targetArea) {
        const type = e.dataTransfer.getData('text/plain');
        const value = e.dataTransfer.getData('text/value');
        const isLayout = type.startsWith('layout-');
        
        if (isLayout) {
            handleLayoutDrop(type, targetArea);
        } else {
            handleContentDrop(type, value, targetArea);
        }
    }

    // Обработчик для сброса МАКЕТОВ
    function handleLayoutDrop(type, targetArea) {
        const mainContentZone = document.getElementById('main-content-zone');
        const isMainZone = mainContentZone.contains(targetArea);

        let newLayoutElement;
        if (type === 'layout-full') {
            newLayoutElement = createFullWidthLayout();
        } else if (type === 'layout-half') {
            newLayoutElement = createHalfWidthLayout();
        }

        if (isMainZone) {
            // В главной зоне ("Main Content") добавляем новый ряд
            const rowsContainer = mainContentZone.querySelector('.main-content-rows');
            rowsContainer.appendChild(newLayoutElement);
        } else {
            // В Header и Footer просто заменяем содержимое
            targetArea.replaceWith(newLayoutElement);
        }
    }

    // Обработчик для сброса КОНТЕНТА
    function handleContentDrop(type, value, targetArea) {
        // Контент можно бросать только в пустую зону, которая не является контейнером для рядов
        if (targetArea.parentElement.classList.contains('layout-container') || targetArea.parentElement.classList.contains('main-content-rows') || targetArea.parentElement.classList.contains('canvas-zone')) {
            switch (type) {
                case 'content-heading':
                    addTextBlock('h1', 'Новый заголовок', targetArea);
                    break;
                case 'content-paragraph':
                    addTextBlock('p', 'Новый параграф...', targetArea);
                    break;
                case 'content-image-color':
                    addImageBlock({ type: 'color', value }, targetArea);
                    break;
                case 'content-image-url':
                    addImageBlock({ type: 'url', value }, targetArea);
                    break;
            }
        }
    }

    // Глобальные слушатели
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.content-block') && !e.target.closest('.sidebar')) {
            deselectAllBlocks();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
            const selectedBlock = document.querySelector('.content-block.selected');
            if (selectedBlock) {
                e.preventDefault();
                selectedBlock.remove();
            }
        }
    });
    
    console.log("Веб-редактор (v3) успешно инициализирован.");
});