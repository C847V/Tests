import { createFullWidthLayout, createHalfWidthLayout } from './components/content.js';
import { addTextBlock, getTextTemplates } from './components/text.js';
import { addImageBlock, getImageTemplates, initImageUpload } from './components/image.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    // Инициализация базовых модулей
    initTemplateManager();
    initExportManager(canvas);
    initImageUpload();
    populateTemplateAccordions();

    /**
     * Проверяет, не выйдет ли новый элемент за пределы холста.
     * @param {number} newElementHeight - Примерная высота нового элемента.
     * @returns {boolean} - True, если есть переполнение.
     */
    function isCanvasOverflowing(newElementHeight = 110) {
        const canvasPaddings = 80; // 40px сверху + 40px снизу
        const maxContentHeight = canvas.offsetHeight - canvasPaddings;
        
        let currentContentHeight = 0;
        // Суммируем высоту всех зон и рядов
        canvas.querySelectorAll('#header-zone, #footer-zone, .main-content-rows > *').forEach(el => {
            currentContentHeight += el.offsetHeight;
        });
        
        // Учитываем отступы между рядами
        const gaps = Math.max(0, canvas.querySelectorAll('.main-content-rows > *').length - 1) * 10;
        currentContentHeight += gaps;

        return (currentContentHeight + newElementHeight) > maxContentHeight;
    }

    /**
     * Заполняет аккордеоны в сайдбаре шаблонами.
     */
    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');

        // Заполняем шаблоны текста
        getTextTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.draggable = true;
            item.dataset.type = 'content-text';
            item.dataset.template = JSON.stringify(template.data);
            textContainer.appendChild(item);
        });

        // ИСПРАВЛЕНО: Заполняем шаблоны изображений
        getImageTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.draggable = true;
            item.dataset.type = 'content-image';
            item.dataset.template = JSON.stringify(template.data);
            imageContainer.appendChild(item);
        });
    }

    // --- Централизованная логика Drag & Drop ---
    document.querySelector('.sidebar').addEventListener('dragstart', (e) => {
        if (e.target.draggable) {
            e.dataTransfer.setData('text/plain', e.target.dataset.type);
            if (e.target.dataset.template) {
                e.dataTransfer.setData('template', e.target.dataset.template);
            }
        }
    });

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

    function handleDrop(e, targetArea) {
        const type = e.dataTransfer.getData('text/plain');
        const templateData = e.dataTransfer.getData('template');
        const isLayout = type.startsWith('layout-');
        
        if (isLayout) {
            if (isCanvasOverflowing()) {
                alert("Невозможно добавить новый макет: достигнут предел высоты страницы.");
                return;
            }
            handleLayoutDrop(type, targetArea);
        } else {
            handleContentDrop(type, templateData, targetArea);
        }
    }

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
            const rowsContainer = mainContentZone.querySelector('.main-content-rows');
            rowsContainer.appendChild(newLayoutElement);
        } else {
            targetArea.replaceWith(newLayoutElement);
        }
    }

    function handleContentDrop(type, templateData, targetArea) {
        const data = JSON.parse(templateData);
        if (type === 'content-text') {
            addTextBlock(data, targetArea);
        } else if (type === 'content-image') {
            addImageBlock(data, targetArea);
        }
    }

    // --- Логика для аккордеонов ---
    document.querySelectorAll('.group-header').forEach(header => {
        header.addEventListener('click', () => {
            const group = header.parentElement;
            group.classList.toggle('active');
        });
    });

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
    
    console.log("Веб-редактор (v7) успешно инициализирован.");
});