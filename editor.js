// /editor.js

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates, addDividerBlock } from './components/text.js';
import { addImageBlock, populateImageTemplates, getImageTemplates, initImageUpload } from './components/image.js';
import { addStudentInfoBlock } from './components/studentInfo.js';
import { addQualitativeInfoBlock } from './components/qualitativeInfo.js';
import { addChartBlock } from './components/chart.js';
import { initPageTemplateSelector } from './components/template.js'; 
import { initExportManager } from './utils/export.js';
import { initJsonExport } from './utils/jsonExport.js';
import { initTooltips } from './utils/tooltip.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';
import { initStepManager } from './utils/stepManager.js';
import { initModalManager } from './utils/modalManager.js';
import { initSidebarManager } from './utils/sidebarManager.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    const sidebar = document.querySelector('.sidebar');

    const appState = {
        selectedBlock: null,
        selectedStudentIds: [],
    };

    // Инициализация всех модулей
    initStepManager();
    initModalManager(appState);
    initSidebarManager(appState);
    initPageTemplateSelector();
    initExportManager();
    initJsonExport();
    initImageUpload(addBlockToCanvas);
    initTooltips();
    
    populateTemplateAccordions();
    initializeEventListeners();

    // Функция для обновления счетчиков блоков на сайдбаре
    function updateSidebarCounters() {
        const counters = document.querySelectorAll('.block-counter');
        counters.forEach(counter => {
            const blockType = counter.dataset.type;
            if (!blockType) return;

            let count;
            if (blockType === 'text') {
                count = canvas.querySelectorAll('.content-block[data-type="text"], .content-block[data-type="divider"]').length;
            } else {
                count = canvas.querySelectorAll(`.content-block[data-type="${blockType}"]`).length;
            }

            if (count > 0) {
                counter.textContent = count;
            } else {
                counter.textContent = '';
            }
        });
    }

    // Главная функция для добавления любого блока на холст
    function addBlockToCanvas(createBlockFunction, data, { position, size } = {}) {
        const blockContainer = canvas.querySelector('.tpl-article') || canvas;
        const boundaryContainer = blockContainer; // Границы = контейнер

        // Передаем данные в функцию создания блока
        const block = createBlockFunction(data);
        if (!block) return;

        // Устанавливаем позицию и размер
        if (position) {
            block.style.top = position.top || 'auto';
            block.style.left = position.left || 'auto';
        } else {
            const blockHeight = parseInt(block.style.height) || 150;
            const blockWidth = parseInt(block.style.width) || 300;
            block.style.top = `${(blockContainer.clientHeight / 2) - (blockHeight / 2)}px`;
            block.style.left = `${(blockContainer.clientWidth / 2) - (blockWidth / 2)}px`;
        }

        if (size) {
            block.style.width = size.width || '300px';
            block.style.height = size.height || 'auto';
        }

        blockContainer.appendChild(block);
        
        // Делаем блок интерактивным
        const onSelect = (selectedBlock) => {
            appState.selectedBlock = selectedBlock;
            document.dispatchEvent(new CustomEvent('updateSidebarView'));
        };
        const onDeselect = () => {
            appState.selectedBlock = null;
            document.dispatchEvent(new CustomEvent('updateSidebarView'));
        };
        makeInteractive(block, boundaryContainer, onSelect, onDeselect);

        updateSidebarCounters();
    }

    // Заполняем аккордеоны шаблонами текста и изображений
    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');
        
        if (textContainer) {
            const templates = getTextTemplates();
            templates.forEach((template, index) => {
                const item = document.createElement('div');
                item.className = 'template-list-item';
                item.textContent = template.name;
                item.dataset.templateIndex = index;
                textContainer.appendChild(item);
            });
        }
        if (imageContainer) {
            populateImageTemplates(imageContainer);
        }
    }

    // Инициализация всех обработчиков событий
    function initializeEventListeners() {
        sidebar.addEventListener('click', (e) => {
            const groupHeader = e.target.closest('.group-header');
            if (groupHeader) {
                groupHeader.parentElement.classList.toggle('active');
                return;
            }

            const addStudentBtn = e.target.closest('#add-student-info-btn');
            if (addStudentBtn) {
                if (appState.selectedStudentIds.length === 0) {
                    alert('まず学習者を選択してください。');
                    return;
                }
                const options = {};
                document.querySelectorAll('#student-info-options input:checked').forEach(el => {
                    options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
                });
                const selectedStudents = studentsDB.filter(s => appState.selectedStudentIds.includes(s.id));
                addBlockToCanvas(addStudentInfoBlock, { options, selectedStudents });
                return;
            }

            const addQualitativeBtn = e.target.closest('#add-qualitative-info-btn');
            if (addQualitativeBtn) {
                const options = { month: document.getElementById('qualitative-month-input').value };
                document.querySelectorAll('#qualitative-info-options .qualitative-option:checked').forEach(el => {
                    options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
                });
                addBlockToCanvas(addQualitativeInfoBlock, options);
                return;
            }

            const addChartBtn = e.target.closest('#add-chart-btn');
            if (addChartBtn) {
                const selectedOptions = [];
                document.querySelectorAll('#charts-container input[type="checkbox"]:checked').forEach(checkbox => {
                    selectedOptions.push(checkbox.nextElementSibling.textContent.trim());
                });
                if (selectedOptions.length === 0) {
                    alert('Please select at least one chart option.');
                    return;
                }
                addBlockToCanvas(addChartBlock, selectedOptions);
                return;
            }
        });

        sidebar.addEventListener('dblclick', (e) => {
            const textTemplateItem = e.target.closest('#text-templates-container .template-list-item');
            if (textTemplateItem) {
                const templateIndex = textTemplateItem.dataset.templateIndex;
                const templates = getTextTemplates();
                const template = templates[templateIndex];
                if (template) {
                    addBlockToCanvas(template.createFn, template.data);
                }
            }
        });

        sidebar.addEventListener('change', (e) => {
            if (e.target.id === 'select-all-qualitative') {
                document.querySelectorAll('#qualitative-info-options .qualitative-option').forEach(checkbox => {
                    checkbox.checked = e.target.checked;
                });
                return;
            }

            if (e.target.id === 'select-all-student-info') {
                document.querySelectorAll('.student-info-option:not(:disabled)').forEach(checkbox => {
                    checkbox.checked = e.target.checked;
                });
                return;
            }

            if (e.target.matches('.student-info-option')) {
                const selectAllCheckbox = document.getElementById('select-all-student-info');
                const allOptions = document.querySelectorAll('.student-info-option');
                selectAllCheckbox.checked = [...allOptions].every(option => option.checked);
                return;
            }
        });

        document.addEventListener('mousedown', (e) => {
            if (!e.target.closest('.content-block') && !e.target.closest('.sidebar')) {
                deselectAllBlocks();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                const selectedBlock = document.querySelector('.content-block.selected');
                if (selectedBlock && !e.target.isContentEditable) {
                    e.preventDefault();
                    selectedBlock.remove();
                    deselectAllBlocks();
                    updateSidebarCounters();
                }
            }
        });
        
        document.addEventListener('addBlock', (e) => {
            addBlockToCanvas(e.detail.createFn, e.detail.data);
        });

        document.addEventListener('addBlockFromTemplate', (e) => {
            addBlockToCanvas(e.detail.createFn, e.detail.data, e.detail.options);
        });

        document.addEventListener('deselectAllBlocks', () => {
            deselectAllBlocks();
        });

        document.addEventListener('blockCountChanged', () => {
            updateSidebarCounters();
        });
    }
    
    console.log("Web Editor with Central State initialized successfully.");
});