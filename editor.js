// /editor.js

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates, addDividerBlock } from './components/text.js';
import { addImageBlock, populateImageTemplates, getImageTemplates, initImageUpload } from './components/image.js';
import { addStudentInfoBlock } from './components/studentInfo.js';
import { addQualitativeInfoBlock } from './components/qualitativeInfo.js';
import { addChartBlock } from './components/chart.js';
import { initTemplateManager } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    
    let selectedStudentIds = [];
    let activeSelection = null;

    // Ссылки на панели и кнопки
    const step1Panel = document.getElementById('step1-panel');
    const step2TemplatePanel = document.getElementById('step2-template-panel');
    const step3ContentPanel = document.getElementById('step3-content-panel');
    const step4ExportPanel = document.getElementById('step4-export-panel');

    const nextToStep2Btn = document.getElementById('next-to-step2-btn');
    const backToStep1Btn = document.getElementById('back-to-step1-btn');
    const nextToStep3Btn = document.getElementById('next-to-step3-btn');
    const backToStep2Btn = document.getElementById('back-to-step2-btn');
    const nextToStep4Btn = document.getElementById('next-to-step4-btn');
    const backToStep3Btn = document.getElementById('back-to-step3-btn');

    const openModalBtn = document.getElementById('open-student-modal-btn');
    const studentModal = document.getElementById('student-modal');
    const studentTableBody = document.querySelector('#student-table tbody');
    const searchInput = document.getElementById('student-search-input');
    const saveBtn = document.getElementById('save-student-selection-btn');
    const cancelBtn = document.getElementById('cancel-student-selection-btn');
    const selectedCountSpan = document.getElementById('selected-count');
    const mainMenuPanel = document.getElementById('main-menu-panel');
    const propertiesPanel = document.getElementById('properties-panel');
    const propertiesTitle = document.getElementById('properties-menu-title');
    const propertiesContent = document.getElementById('properties-menu-content');
    const backToMainMenuBtn = document.getElementById('back-to-main-menu-btn');
    const step3Navigation = document.getElementById('step3-navigation');
    const fullWidthBtn = document.getElementById('set-full-width');
    const halfWidthBtn = document.getElementById('set-half-width');
    const selectAllStudentsModalCheckbox = document.getElementById('select-all-students-modal');
     const studentSelectionWarning = document.getElementById('student-selection-warning');

    initTemplateManager(canvas);
    initExportManager(canvas);
    initImageUpload(addBlockToCanvas);
    populateTemplateAccordions();
    initializeEventListeners();


    function checkStudentSelectionCount() {
        const selectedCount = studentTableBody.querySelectorAll('input[type="checkbox"]:checked').length;
        if (selectedCount > 1) {
            studentSelectionWarning.style.display = 'block';
        } else {
            studentSelectionWarning.style.display = 'none';
        }
    }

    selectAllStudentsModalCheckbox.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        const checkboxesInTable = studentTableBody.querySelectorAll('input[type="checkbox"]');
        checkboxesInTable.forEach(checkbox => {
            checkbox.checked = isChecked;
        });
        checkStudentSelectionCount(); // Проверяем после изменения
    });

    studentTableBody.addEventListener('change', (e) => {
        if (e.target.matches('input[type="checkbox"]')) {
            syncSelectAllModalCheckbox();
            checkStudentSelectionCount(); // Проверяем после изменения
        }
    });
    // ==================================================
    // Properties Panel Content Generators
    // ==================================================
    function createImagePropertiesMenu(block) {
        const container = document.createElement('div');
        const imageDiv = block.querySelector('.image-container');

        const replaceSection = document.createElement('div');
        replaceSection.className = 'form-group';
        replaceSection.innerHTML = `<h3>画像の差し替え</h3>`;
        
        const gridContainer = document.createElement('div');
        gridContainer.className = 'template-grid';

        const uploadBtn = document.createElement('div');
        uploadBtn.className = 'template-grid-item';
        uploadBtn.id = 'add-photo-btn';
        uploadBtn.innerHTML = `<img src="assets/icons/plus.svg" class="icon" alt="Add"><span class="add-photo-text">写真を追加</span>`;
        uploadBtn.addEventListener('click', () => {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.onchange = e => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = event => {
                        if (imageDiv) imageDiv.style.backgroundImage = `url(${event.target.result})`;
                    };
                    reader.readAsDataURL(file);
                }
            };
            fileInput.click();
        });
        gridContainer.appendChild(uploadBtn);

        getImageTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-grid-item';
            item.style.backgroundImage = `url(${template.preview.value})`;
            item.addEventListener('click', () => {
                if (imageDiv) imageDiv.style.backgroundImage = `url(${template.data.value})`;
            });
            gridContainer.appendChild(item);
        });
        replaceSection.appendChild(gridContainer);
        container.appendChild(replaceSection);
        container.appendChild(document.createElement('hr'));

        const borderSection = document.createElement('div');
        borderSection.className = 'form-group';
        borderSection.innerHTML = `<h3>枠線</h3>`;
        const borderSelect = document.createElement('select');
        borderSelect.className = 'sidebar-input';
        const borders = {
            'No Border': '', 'Solid Black': 'border-solid', 'Dashed Gray': 'border-dashed',
            'Groove': 'border-groove', 'Solid Blue': 'border-blue', 'Solid Red': 'border-red', 'Solid Green': 'border-green'
        };
        for (const name in borders) {
            const option = document.createElement('option');
            option.value = borders[name];
            option.textContent = name;
            borderSelect.appendChild(option);
        }
        borderSelect.addEventListener('change', (e) => {
            Object.values(borders).forEach(cls => { if (cls) block.classList.remove(cls); });
            if (e.target.value) block.classList.add(e.target.value);
        });
        borderSection.appendChild(borderSelect);
        container.appendChild(borderSection);
        container.appendChild(document.createElement('hr'));

        const descButton = document.createElement('button');
        descButton.className = 'sidebar-btn secondary';
        descButton.textContent = block.querySelector('.image-description') ? 'Remove Description' : 'Add Description';
        descButton.addEventListener('click', () => {
            const existingDesc = block.querySelector('.image-description');
            if (existingDesc) {
                existingDesc.remove();
                descButton.textContent = 'Add Description';
            } else {
                const description = document.createElement('div');
                description.className = 'image-description';
                description.contentEditable = true;
                description.textContent = 'Enter description...';
                block.appendChild(description);
                descButton.textContent = 'Remove Description';
            }
        });
        container.appendChild(descButton);
        
        return container;
    }

    function createTextPropertiesMenu(block) {
        const container = document.createElement('div');
        container.innerHTML = `
            <div class="form-group">
                <h3>テキストテンプレート</h3>
                <div id="text-templates-in-properties"></div>
            </div>
        `;
        const textTemplatesContainer = container.querySelector('#text-templates-in-properties');
        getTextTemplates().forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.addEventListener('click', () => {
                const wrapper = block.querySelector('.content-wrapper');
                wrapper.innerHTML = '';

                if (template.name === '区切り線') {
                    block.dataset.type = 'divider';
                    wrapper.appendChild(document.createElement('hr'));
                } else {
                    block.dataset.type = 'text';
                    const newContent = document.createElement(template.data.tag);
                    newContent.contentEditable = true;
                    newContent.innerHTML = template.data.content;
                    wrapper.appendChild(newContent);
                }
            });
            textTemplatesContainer.appendChild(item);
        });
        return container;
    }

    // ==================================================
    // Sidebar View Management
    // ==================================================
    function updateSidebarView(selectedBlock) {
        activeSelection = selectedBlock;

        if (!selectedBlock) {
            mainMenuPanel.style.display = 'block';
            propertiesPanel.style.display = 'none';
            step3Navigation.style.display = 'flex'; 
        } else {
            mainMenuPanel.style.display = 'none';
            propertiesPanel.style.display = 'block';
            step3Navigation.style.display = 'none'; 
            
            if (selectedBlock.classList.contains('full-width')) {
                fullWidthBtn.classList.add('active');
                halfWidthBtn.classList.remove('active');
            } else if (selectedBlock.classList.contains('half-width')) {
                halfWidthBtn.classList.add('active');
                fullWidthBtn.classList.remove('active');
            } else {
                fullWidthBtn.classList.remove('active');
                halfWidthBtn.classList.remove('active');
            }
            
            propertiesContent.innerHTML = '';
            const blockType = selectedBlock.dataset.type;

            if (blockType === 'image') {
                propertiesTitle.textContent = '画像の編集';
                propertiesContent.appendChild(createImagePropertiesMenu(selectedBlock));
            } else if (blockType === 'text' || blockType === 'divider') {
                propertiesTitle.textContent = 'テキストの編集';
                propertiesContent.appendChild(createTextPropertiesMenu(selectedBlock));
            } else {
                propertiesTitle.textContent = 'プロパティ';
                propertiesContent.innerHTML = `<p>このブロックには編集可能なプロパティがありません。</p>`;
            }
        }
    }

    // ==================================================
    // CORE FUNCTIONS
    // ==================================================
    function addBlockToCanvas(createBlockFunction, data, students = null) {
        const block = createBlockFunction(data, students);
        if (!block) return;

        if (document.getElementById('set-full-width').classList.contains('active')) {
            block.classList.add('full-width');
        } else if (document.getElementById('set-half-width').classList.contains('active')) {
            block.classList.add('half-width');
        }

        const canvasRect = canvas.getBoundingClientRect();
        const blockHeight = parseInt(block.style.height) || 150;
        
        block.style.top = `${(canvas.clientHeight / 2) - (blockHeight / 2)}px`;
        
        if (!block.classList.contains('full-width')) {
            const blockWidth = parseInt(block.style.width) || 300;
            block.style.left = `${(canvas.clientWidth / 2) - (blockWidth / 2)}px`;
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

    function syncSelectAllModalCheckbox() {
        const allCheckboxes = [...studentTableBody.querySelectorAll('input[type="checkbox"]')];
        const allChecked = allCheckboxes.every(checkbox => checkbox.checked);
        selectAllStudentsModalCheckbox.checked = allCheckboxes.length > 0 && allChecked;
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
        syncSelectAllModalCheckbox();
    }

    // ==================================================
    // EVENT LISTENERS INITIALIZATION
    // ==================================================
    function initializeEventListeners() {
        // --- Step Navigation ---
        nextToStep2Btn.addEventListener('click', () => {
            step1Panel.classList.remove('active');
            step2TemplatePanel.classList.add('active');
        });

        backToStep1Btn.addEventListener('click', () => {
            step2TemplatePanel.classList.remove('active');
            step1Panel.classList.add('active');
        });

        nextToStep3Btn.addEventListener('click', () => {
            step2TemplatePanel.classList.remove('active');
            step3ContentPanel.classList.add('active');
        });

        backToStep2Btn.addEventListener('click', () => {
            step3ContentPanel.classList.remove('active');
            step2TemplatePanel.classList.add('active');
        });

        nextToStep4Btn.addEventListener('click', () => {
            step3ContentPanel.classList.remove('active');
            step4ExportPanel.classList.add('active');
        });

        backToStep3Btn.addEventListener('click', () => {
            step4ExportPanel.classList.remove('active');
            step3ContentPanel.classList.add('active');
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
            nextToStep2Btn.disabled = selectedStudentIds.length === 0;
            
            studentModal.classList.remove('visible');
        });

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredStudents = studentsDB.filter(student => 
                student.name.toLowerCase().includes(searchTerm)
            );
            populateStudentTable(filteredStudents);
        });

        selectAllStudentsModalCheckbox.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            const checkboxesInTable = studentTableBody.querySelectorAll('input[type="checkbox"]');
            checkboxesInTable.forEach(checkbox => {
                checkbox.checked = isChecked;
            });
        });

        studentTableBody.addEventListener('change', (e) => {
            if (e.target.matches('input[type="checkbox"]')) {
                syncSelectAllModalCheckbox();
            }
        });

        // --- Block Width Controls (in Properties Panel) ---
        fullWidthBtn.addEventListener('click', () => {
            if (activeSelection) {
                activeSelection.style.width = '';
                activeSelection.classList.remove('half-width');
                activeSelection.classList.add('full-width');
                fullWidthBtn.classList.add('active');
                halfWidthBtn.classList.remove('active');
            }
        });

        halfWidthBtn.addEventListener('click', () => {
            if (activeSelection) {
                activeSelection.style.width = '';
                activeSelection.classList.remove('full-width');
                activeSelection.classList.add('half-width');
                halfWidthBtn.classList.add('active');
                fullWidthBtn.classList.remove('active');
            }
        });

        // --- Accordion Logic ---
        document.querySelectorAll('.group-header').forEach(header => {
            header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
        });

        // --- Add Block Buttons ---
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

        // --- Global Listeners ---
        backToMainMenuBtn.addEventListener('click', () => {
            deselectAllBlocks();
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
    }
    
    console.log("Web Editor with Steps initialized successfully.");
});