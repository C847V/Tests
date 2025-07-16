import { addTextBlock, getTextTemplates } from './components/text.js';
import { addImageBlock, getImageTemplates, initImageUpload } from './components/image.js';
import { addChartBlock } from './components/chart.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    initTemplateManager(canvas);
    initExportManager(canvas);
    initImageUpload(); // Эта функция теперь пустая, но оставим для структуры
    populateTemplateAccordions();

    function addBlockToCanvas(createBlockFunction, data) {
        const block = createBlockFunction(data);
        // Если createBlockFunction вернула null (как в случае с 'upload'), ничего не делаем
        if (!block) return;

        const canvasRect = canvas.getBoundingClientRect();
        const blockWidth = parseInt(block.style.width) || 300;
        const blockHeight = parseInt(block.style.height) || 150;
        block.style.top = `${(canvas.clientHeight / 2) - (blockHeight / 2)}px`;
        block.style.left = `${(canvas.clientWidth / 2) - (blockWidth / 2)}px`;
        canvas.appendChild(block);
        makeInteractive(block, canvas);
    }

    // НОВОЕ: Слушатель для асинхронного добавления блоков (например, после загрузки файла)
    document.addEventListener('addBlock', (e) => {
        const { createFn, data } = e.detail;
        addBlockToCanvas(createFn, data);
    });

    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');

        getTextTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.addEventListener('dblclick', () => addBlockToCanvas(addTextBlock, template.data));
            textContainer.appendChild(item);
        });

        getImageTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.addEventListener('dblclick', () => addBlockToCanvas(addImageBlock, template.data));
            imageContainer.appendChild(item);
        });
    }

    // --- Block Width Logic ---
    document.getElementById('set-full-width').addEventListener('click', () => {
        const selected = document.querySelector('.content-block.selected');
        if (selected) {
            selected.style.width = '';
            selected.classList.remove('half-width');
            selected.classList.add('full-width');
        }
    });

    document.getElementById('set-half-width').addEventListener('click', () => {
        const selected = document.querySelector('.content-block.selected');
        if (selected) {
            selected.style.width = '';
            selected.classList.remove('full-width');
            selected.classList.add('half-width');
        }
    });

    // --- Accordion Logic ---
    document.querySelectorAll('.group-header').forEach(header => {
        header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
    });

    // --- Chart Logic ---
    document.getElementById('add-chart-btn').addEventListener('click', () => {
        const selectedOptions = [];
        document.querySelectorAll('#charts-container input[type="checkbox"]:checked').forEach(checkbox => {
            selectedOptions.push(checkbox.parentElement.textContent.trim());
        });

        if (selectedOptions.length === 0) {
            alert('Please select at least one chart option.');
            return;
        }
        
        addBlockToCanvas(addChartBlock, selectedOptions);
    });


    // --- Global Listeners ---
    canvas.addEventListener('mousedown', (e) => {
        if (e.target === canvas) deselectAllBlocks();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
            const selectedBlock = document.querySelector('.content-block.selected');
            if (selectedBlock && !e.target.isContentEditable) {
                e.preventDefault();
                selectedBlock.remove();
            }
        }
    });
    
    console.log("Web Editor (Free Canvas) initialized successfully.");
});