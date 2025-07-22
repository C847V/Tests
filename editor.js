// /editor.js

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates } from './components/text.js';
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
    const mainMenuPanel = document.getElementById('main-menu-panel');
    const propertiesPanel = document.getElementById('properties-panel');
    const propertiesTitle = document.getElementById('properties-menu-title');
    const propertiesContent = document.getElementById('properties-menu-content');
    const backToMainMenuBtn = document.getElementById('back-to-main-menu-btn');
    // ИЗМЕНЕНИЕ: Получаем ссылку на навигационный блок
    const step2Navigation = document.getElementById('step2-navigation');

    initTemplateManager(canvas);
    initExportManager(canvas);
    initImageUpload(addBlockToCanvas);
    populateTemplateAccordions();
    initializeEventListeners();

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
                const newContent = document.createElement(template.data.tag);
                newContent.contentEditable = true;
                newContent.innerHTML = template.data.content;
                
                const wrapper = block.querySelector('.content-wrapper');
                wrapper.innerHTML = '';
                wrapper.appendChild(newContent);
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
            step2Navigation.style.display = 'flex'; 
        } else {
            mainMenuPanel.style.display = 'none';
            propertiesPanel.style.display = 'block';
            step2Navigation.style.display = 'none'; 
            
            propertiesContent.innerHTML = '';
            const blockType = selectedBlock.dataset.type;

            if (blockType === 'image') {
                propertiesTitle.textContent = '画像の編集';
                propertiesContent.appendChild(createImagePropertiesMenu(selectedBlock));
            } else if (blockType === 'text') {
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

        document.querySelectorAll('.group-header').forEach(header => {
            header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
        });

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