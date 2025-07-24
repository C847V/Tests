// /editor.js

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates, addDividerBlock } from './components/text.js';
import { addImageBlock, populateImageTemplates, getImageTemplates, initImageUpload } from './components/image.js';
import { addStudentInfoBlock } from './components/studentInfo.js';
import { addQualitativeInfoBlock } from './components/qualitativeInfo.js';
import { addChartBlock } from './components/chart.js';
import { initPageTemplateSelector } from './components/template.js'; 
import { initExportManager } from './utils/export.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';
import { initStepManager } from './utils/stepManager.js';
import { initModalManager } from './utils/modalManager.js';
import { initSidebarManager } from './utils/sidebarManager.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    initStepManager();
    const getSelectedStudentIds = initModalManager();
    const updateSidebarView = initSidebarManager(getSelectedStudentIds);
    initPageTemplateSelector();
    initExportManager(canvas);
    initImageUpload(addBlockToCanvas);
    populateTemplateAccordions();
    initializeEventListeners();

    // ==================================================
    // CORE FUNCTIONS
    // ==================================================
    function addBlockToCanvas(createBlockFunction, data, { position, size } = {}) {
        // ИЗМЕНЕНИЕ: Проверяем, переданы ли студенты внутри data
        const students = data.selectedStudents || null;
        const blockData = data.options || data;

        const block = createBlockFunction(blockData, students);
        if (!block) return;

        if (position) {
            block.style.top = position.top || 'auto';
            block.style.left = position.left || 'auto';
        } else {
            const blockHeight = parseInt(block.style.height) || 150;
            const blockWidth = parseInt(block.style.width) || 300;
            block.style.top = `${(canvas.clientHeight / 2) - (blockHeight / 2)}px`;
            block.style.left = `${(canvas.clientWidth / 2) - (blockWidth / 2)}px`;
        }

        if (size) {
            block.style.width = size.width || '300px';
            block.style.height = size.height || 'auto';
        } else if (!position) {
            // Эта логика теперь не нужна, так как ширина задается в панели свойств
        }

        canvas.appendChild(block);
        makeInteractive(block, canvas, updateSidebarView, () => updateSidebarView(null));
    }

    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');

        if (textContainer) {
            getTextTemplates().forEach(template => {
                const item = document.createElement('div');
                item.className = 'template-list-item';
                item.textContent = template.name;
                item.addEventListener('dblclick', () => addBlockToCanvas(template.createFn, template.data));
                textContainer.appendChild(item);
            });
        }

        if (imageContainer) {
            populateImageTemplates(imageContainer);
        }
    }

    // ==================================================
    // EVENT LISTENERS INITIALIZATION
    // ==================================================
    function initializeEventListeners() {
        document.querySelectorAll('.group-header').forEach(header => {
            header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
        });

        document.getElementById('add-student-info-btn').addEventListener('click', () => {
            const selectedStudentIds = getSelectedStudentIds();
            if (selectedStudentIds.length === 0) {
                alert('まず学習者を選択してください。');
                return;
            }
            const options = {};
            document.querySelectorAll('#student-info-options input:checked').forEach(el => {
                options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
            });
            const selectedStudents = studentsDB.filter(s => selectedStudentIds.includes(s.id));
            addBlockToCanvas(addStudentInfoBlock, { options, selectedStudents });
        });

        document.getElementById('add-qualitative-info-btn').addEventListener('click', () => {
            const options = {
                month: document.getElementById('qualitative-month-input').value
            };
            document.querySelectorAll('#qualitative-info-options .qualitative-option:checked').forEach(el => {
                options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
            });
            addBlockToCanvas(addQualitativeInfoBlock, options);
        });

        document.getElementById('select-all-qualitative').addEventListener('change', (e) => {
            document.querySelectorAll('#qualitative-info-options .qualitative-option').forEach(checkbox => {
                checkbox.checked = e.target.checked;
            });
        });

        const selectAllStudentInfoCheckbox = document.getElementById('select-all-student-info');
        const studentInfoOptions = document.querySelectorAll('.student-info-option');

        if (selectAllStudentInfoCheckbox && studentInfoOptions.length > 0) {
            selectAllStudentInfoCheckbox.addEventListener('change', (event) => {
                const isChecked = event.target.checked;
                studentInfoOptions.forEach(checkbox => {
                    checkbox.checked = isChecked;
                });
            });

            studentInfoOptions.forEach(checkbox => {
                checkbox.addEventListener('change', () => {
                    const allAreChecked = [...studentInfoOptions].every(option => option.checked);
                    selectAllStudentInfoCheckbox.checked = allAreChecked;
                });
            });
        }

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

        canvas.addEventListener('mousedown', (e) => {
            if (e.target === canvas) {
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
                }
            }
        });
        
        document.addEventListener('addBlock', (e) => {
            const { createFn, data } = e.detail;
            addBlockToCanvas(createFn, data);
        });

        document.addEventListener('addBlockFromTemplate', (e) => {
            const { createFn, data, options } = e.detail;
            addBlockToCanvas(createFn, data, options);
        });

        document.addEventListener('deselectAllBlocks', () => {
            deselectAllBlocks();
        });
    }
    
    console.log("Web Editor with Steps initialized successfully.");
});