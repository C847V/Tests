// /editor.js

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates } from './components/text.js';
import { addImageBlock, populateImageTemplates, initImageUpload } from './components/image.js';
import { addStudentInfoBlock } from './components/studentInfo.js';
import { addQualitativeInfoBlock } from './components/qualitativeInfo.js';
import { addChartBlock } from './components/chart.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    // --- State Management ---
    let selectedStudentIds = [];

    // --- Element References ---
    const step1Panel = document.getElementById('step1-panel');
    const step2Panel = document.getElementById('step2-panel');
    const step3Panel = document.getElementById('step3-panel');
    const nextStepBtn = document.getElementById('next-step-btn');
    const prevStepBtn = document.getElementById('prev-step-btn');
    const nextToExportBtn = document.getElementById('next-to-export-btn');
    const backToEditBtn = document.getElementById('back-to-edit-btn'); 
    const openModalBtn = document.getElementById('open-student-modal-btn');
    const studentModal = document.getElementById('student-modal');
    const studentTableBody = document.querySelector('#student-table tbody');
    const searchInput = document.getElementById('student-search-input');
    const saveBtn = document.getElementById('save-student-selection-btn');
    const cancelBtn = document.getElementById('cancel-student-selection-btn');
    const selectedCountSpan = document.getElementById('selected-count');

    // --- Initialization ---
    initTemplateManager(canvas);
    initExportManager(canvas);
    initImageUpload(addBlockToCanvas);
    populateTemplateAccordions();
    initializeEventListeners();

    // ==================================================
    // CORE FUNCTIONS
    // ==================================================

    function addBlockToCanvas(createBlockFunction, data, students = null) {
        const block = createBlockFunction(data, students);
        if (!block) return;

        // ИЗМЕНЕНИЕ: Динамически устанавливаем ширину в зависимости от активной кнопки
        if (document.getElementById('set-full-width').classList.contains('active')) {
            block.classList.add('full-width');
        } else if (document.getElementById('set-half-width').classList.contains('active')) {
            block.classList.add('half-width');
        }

        const canvasRect = canvas.getBoundingClientRect();
        const blockHeight = parseInt(block.style.height) || 150;
        
        // Центрируем только по вертикали
        block.style.top = `${(canvas.clientHeight / 2) - (blockHeight / 2)}px`;
        
        // Если блок не на всю ширину, центрируем его и по горизонтали
        if (!block.classList.contains('full-width')) {
            const blockWidth = parseInt(block.style.width) || 300;
            block.style.left = `${(canvas.clientWidth / 2) - (blockWidth / 2)}px`;
        }

        canvas.appendChild(block);
        makeInteractive(block, canvas);
    }

    function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        const imageContainer = document.getElementById('image-templates-container');

        if (textContainer) {
            getTextTemplates().forEach(template => {
                const item = document.createElement('div');
                item.className = 'template-list-item';
                item.textContent = template.name;
                item.addEventListener('dblclick', () => addBlockToCanvas(addTextBlock, template.data));
                textContainer.appendChild(item);
            });
        }

        if (imageContainer) {
            populateImageTemplates(imageContainer);
        }
    }

    function populateStudentTable(students) {
        studentTableBody.innerHTML = '';
        students.forEach(student => {
            const row = document.createElement('tr');
            const isChecked = selectedStudentIds.includes(student.id) ? 'checked' : '';
            row.innerHTML = `
                <td>
                    <label class="table-checkbox-label">
                        <input type="checkbox" data-id="${student.id}" ${isChecked}>
                        <span></span>
                    </label>
                </td>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.affiliation}</td>
            `;
            studentTableBody.appendChild(row);
        });
    }

    // ==================================================
    // EVENT LISTENERS INITIALIZATION
    // ==================================================
    function initializeEventListeners() {
        // --- Step Navigation ---
        nextStepBtn.addEventListener('click', () => {
            step1Panel.classList.remove('active');
            step2Panel.classList.add('active');
        });

        prevStepBtn.addEventListener('click', () => {
            step2Panel.classList.remove('active');
            step1Panel.classList.add('active');
        });

        nextToExportBtn.addEventListener('click', () => {
            step2Panel.classList.remove('active');
            step3Panel.classList.add('active');
        });

        backToEditBtn.addEventListener('click', () => {
            step3Panel.classList.remove('active');
            step2Panel.classList.add('active');
        });

        // --- Student Selection Modal ---
        openModalBtn.addEventListener('click', () => {
            populateStudentTable(studentsDB);
            studentModal.classList.add('visible');
        });

        cancelBtn.addEventListener('click', () => studentModal.classList.remove('visible'));
        studentModal.addEventListener('click', (e) => {
            if (e.target === studentModal) studentModal.classList.remove('visible');
        });

        saveBtn.addEventListener('click', () => {
            selectedStudentIds = [];
            const checkedBoxes = studentTableBody.querySelectorAll('input[type="checkbox"]:checked');
            checkedBoxes.forEach(box => {
                selectedStudentIds.push(parseInt(box.dataset.id));
            });
            
            selectedCountSpan.textContent = selectedStudentIds.length;
            nextStepBtn.disabled = selectedStudentIds.length === 0;
            
            studentModal.classList.remove('visible');
        });

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredStudents = studentsDB.filter(student => 
                student.name.toLowerCase().includes(searchTerm)
            );
            populateStudentTable(filteredStudents);
        });

        // --- Block Width Controls ---
        const fullWidthBtn = document.getElementById('set-full-width');
        const halfWidthBtn = document.getElementById('set-half-width');

        fullWidthBtn.addEventListener('click', () => {
            const selected = document.querySelector('.content-block.selected');
            if (selected) {
                selected.style.width = '';
                selected.classList.remove('half-width');
                selected.classList.add('full-width');
                fullWidthBtn.classList.add('active');
                halfWidthBtn.classList.remove('active');
            }
        });

        halfWidthBtn.addEventListener('click', () => {
            const selected = document.querySelector('.content-block.selected');
            if (selected) {
                selected.style.width = '';
                selected.classList.remove('full-width');
                selected.classList.add('half-width');
                halfWidthBtn.classList.add('active');
                fullWidthBtn.classList.remove('active');
            }
        });

        // --- Accordion Logic ---
        document.querySelectorAll('.group-header').forEach(header => {
            header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
        });

        // --- New Blocks Logic ---
        document.getElementById('add-student-info-btn').addEventListener('click', () => {
            if (selectedStudentIds.length === 0) {
                alert('まず学習者を選択してください。');
                return;
            }
            const options = {};
            document.querySelectorAll('#student-info-options input:checked').forEach(el => {
                options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
            });
            const selectedStudents = studentsDB.filter(s => selectedStudentIds.includes(s.id));
            addBlockToCanvas(addStudentInfoBlock, options, selectedStudents);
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

        // --- "Select All" for Qualitative Info ---
        document.getElementById('select-all-qualitative').addEventListener('change', (e) => {
            document.querySelectorAll('#qualitative-info-options .qualitative-option').forEach(checkbox => {
                checkbox.checked = e.target.checked;
            });
        });

        // --- "Select All" for Student Info ---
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
        
        document.addEventListener('addBlock', (e) => {
            const { createFn, data } = e.detail;
            addBlockToCanvas(createFn, data);
        });
    }
    
    console.log("Web Editor with Steps initialized successfully.");
});