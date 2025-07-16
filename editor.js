import { createFullWidthLayout, createHalfWidthLayout } from './components/content.js';
import { addTextBlock, getTextTemplates } from './components/text.js';
import { addImageBlock, getImageTemplates, initImageUpload } from './components/image.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { deselectAllBlocks, initDeleteListeners } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    initTemplateManager();
    initExportManager(canvas);
    initImageUpload();
    populateTemplateAccordions();
    initDeleteListeners();

    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');

        getTextTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.draggable = true;
            item.dataset.type = 'content-text';
            item.dataset.template = JSON.stringify(template.data);
            textContainer.appendChild(item);
        });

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
        
        // ИЗМЕНЕНО: Упрощенная и единая логика для всех зон
        const isLayoutTarget = targetArea.classList.contains('content-rows');
        const isContentTarget = !isLayoutTarget;

        if (isLayout && isLayoutTarget) {
            handleLayoutDrop(type, targetArea);
        } else if (!isLayout && isContentTarget) {
            handleContentDrop(type, templateData, targetArea);
        } else {
            console.warn("Недопустимая операция.");
        }
    }

    function handleLayoutDrop(type, targetArea) {
        // Лимит в 4 блока теперь применяется ко всем зонам
        if (targetArea.children.length >= 4) {
            alert("Невозможно добавить новый макет: достигнут лимит в 4 блока для этой зоны.");
            return;
        }

        let newLayoutElement;
        if (type === 'layout-full') {
            newLayoutElement = createFullWidthLayout();
        } else if (type === 'layout-half') {
            newLayoutElement = createHalfWidthLayout();
        }

        targetArea.appendChild(newLayoutElement);
    }

    function handleContentDrop(type, templateData, targetArea) {
        const data = JSON.parse(templateData);
        if (type === 'content-text') {
            addTextBlock(data, targetArea);
        } else if (type === 'content-image') {
            addImageBlock(data, targetArea);
        }
    }

    document.querySelectorAll('.group-header').forEach(header => {
        header.addEventListener('click', () => {
            const group = header.parentElement;
            group.classList.toggle('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.content-block') && !e.target.closest('.sidebar')) {
            deselectAllBlocks();
        }
    });
    
    console.log("Веб-редактор (v16) успешно инициализирован.");
});