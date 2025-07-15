// Импортируем создателей контента
import { createFullWidthLayout, createHalfWidthLayout } from './components/content.js';
import { addTextBlock } from './components/text.js';
import { addImageBlock, initImageUpload } from './components/image.js';

// Импортируем утилиты
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    // Инициализация базовых модулей
    initTemplateManager();
    initExportManager(canvas);
    initImageUpload(canvas, handleDrop); // Передаем обработчик дропа для загруженных картинок

    // --- Централизованная логика Drag & Drop ---

    // 1. Делаем элементы в сайдбаре перетаскиваемыми
    document.querySelectorAll('.sidebar [draggable="true"]').forEach(item => {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', item.dataset.type);
            if (item.dataset.value) {
                e.dataTransfer.setData('text/value', item.dataset.value);
            }
        });
    });

    // 2. Используем делегирование событий для обработки всех drop-зон на холсте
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

    // 3. Главный обработчик сброса элемента
    function handleDrop(e, targetArea) {
        const type = e.dataTransfer.getData('text/plain');
        const value = e.dataTransfer.getData('text/value');

        switch (type) {
            // Макеты
            case 'layout-full':
                createFullWidthLayout(targetArea);
                break;
            case 'layout-half':
                createHalfWidthLayout(targetArea);
                break;
            // Контент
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
    
    console.log("Веб-редактор (v2) успешно инициализирован.");
});