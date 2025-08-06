// /editor.js (Финальная версия с интеграцией PowerPoint)

import { studentsDB } from './database/students.js';
import { addTextBlock, getTextTemplates, addDividerBlock } from './components/text.js';
import { addImageBlock, initImageHandling } from './components/image.js';
import { addStudentInfoBlock } from './components/studentInfo.js';
import { addQualitativeInfoBlock } from './components/qualitativeInfo.js';
import { addChartBlock } from './components/chart.js';
import { initPageTemplateSelector } from './components/template.js'; 
import { initExportManager } from './utils/export.js';
import { initTooltips, initTextPreviewTooltips } from './utils/tooltip.js';
import { makeInteractive, deselectAllBlocks } from './utils/interactions.js';
import { initStepManager } from './utils/stepManager.js';
import { initModalManager } from './utils/modalManager.js';
import { initSidebarManager } from './utils/sidebarManager.js';
import { initProjectManager, loadProjectById } from './logic/projectManager.js';
// ИЗМЕНЕНИЕ: Импортируем новый менеджер экспорта
import { initPowerPointExportManager } from './utils/exportPP.js';

document.addEventListener('DOMContentLoaded', async () => {
    const canvas = document.getElementById('canvas');
    const sidebar = document.querySelector('.sidebar');

    const appState = {
        selectedBlock: null,
        selectedStudentIds: [],
    };

    let isPreloaded = false;

    // --- Инициализация всех модулей ---
    const stepManager = initStepManager();
    initModalManager(appState);
    initSidebarManager(appState);
    initPageTemplateSelector();
    initExportManager(); // Ваш экспорт PDF/PNG
    initPowerPointExportManager(); // ИЗМЕНЕНИЕ: Новый экспорт PowerPoint
    initImageHandling(addBlockToCanvas); 
    initTooltips();
    initializeEventListeners(stepManager, () => isPreloaded); 
    initProjectManager(); 
    
    await populateTemplateAccordions();
    updateSidebarCounters();

    // --- Логика предварительной загрузки ---
    const projectIdToLoad = sessionStorage.getItem('project_to_load_id');
    const selectedTemplateId = sessionStorage.getItem('selected_template_id');

    if (projectIdToLoad) {
        await loadProjectById(projectIdToLoad);
        isPreloaded = true;
        sessionStorage.removeItem('project_to_load_id');
    } else if (selectedTemplateId && selectedTemplateId !== 'blank') {
        const templateButton = document.querySelector(`.page-template-btn[data-template-id="${selectedTemplateId}"]`);
        if (templateButton) {
            templateButton.click();
        }
        isPreloaded = true;
        sessionStorage.removeItem('selected_template_id');
    }

    stepManager.goToStep(1);
    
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
            counter.textContent = count > 0 ? count : '';
        });
    }

    function addBlockToCanvas(createBlockFunction, data, { position, size } = {}) {
        const blockContainer = canvas.querySelector('.tpl-article') || canvas;
        const boundaryContainer = blockContainer;
        const block = createBlockFunction(data);
        if (!block) return;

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

    async function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        if (textContainer) {
            const templates = await getTextTemplates();
            templates.forEach((template, index) => {
                const item = document.createElement('div');
                item.className = 'template-list-item';
                item.textContent = template.name;
                item.dataset.templateIndex = index;
                textContainer.appendChild(item);
            });
            initTextPreviewTooltips(textContainer, templates);
        }
    }

    function initializeEventListeners(stepManager, getIsPreloaded) {
        const nextToStep2Btn = document.getElementById('next-to-step2-btn');
        const backToStep1Btn = document.getElementById('back-to-step1-btn');
        const nextToStep3Btn = document.getElementById('next-to-step3-btn');
        const backToStep2Btn = document.getElementById('back-to-step2-btn');
        const nextToStep4Btn = document.getElementById('next-to-step4-btn');
        const backToStep3Btn = document.getElementById('back-to-step3-btn');

        nextToStep2Btn.addEventListener('click', () => {
            if (getIsPreloaded()) {
                stepManager.goToStep(3);
            } else {
                stepManager.goToStep(2);
            }
        });

        backToStep2Btn.addEventListener('click', () => {
            if (getIsPreloaded()) {
                stepManager.goToStep(1);
            } else {
                stepManager.goToStep(2);
            }
        });

        backToStep1Btn.addEventListener('click', () => stepManager.goToStep(1));
        nextToStep3Btn.addEventListener('click', () => stepManager.goToStep(3));
        nextToStep4Btn.addEventListener('click', () => stepManager.goToStep(4));
        backToStep3Btn.addEventListener('click', () => stepManager.goToStep(3));

        const chartContainer = document.getElementById('charts-container');
        const numberInput = chartContainer.querySelector('#chart-number-input');
        const fabMmseCheckboxes = chartContainer.querySelectorAll('.form-group.checkbox-group:last-of-type input[type="checkbox"]');
        
        function updateInitialChartControls() {
            const maxAllowed = parseInt(numberInput.value, 10);
            const isSingleSession = (maxAllowed === 1);
            let checkedCount = 0;
            fabMmseCheckboxes.forEach(cb => { if (cb.checked) checkedCount++; });
            const limitReached = checkedCount >= maxAllowed;
            fabMmseCheckboxes.forEach(cb => {
                const isGraph = cb.value.includes('graph');
                cb.disabled = (isGraph && isSingleSession) || (limitReached && !cb.checked);
            });
        }
        function handleInitialNumberInputChange() {
            fabMmseCheckboxes.forEach(cb => { cb.checked = false; });
            updateInitialChartControls();
        }
        numberInput.addEventListener('input', handleInitialNumberInputChange);
        fabMmseCheckboxes.forEach(cb => {
            cb.addEventListener('change', updateInitialChartControls);
        });
        updateInitialChartControls();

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
                document.querySelectorAll('#charts-container .checkbox-group input[type="checkbox"]:checked').forEach(checkbox => {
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

        sidebar.addEventListener('dblclick', async (e) => {
            const textTemplateItem = e.target.closest('#text-templates-container .template-list-item');
            if (textTemplateItem) {
                const templateIndex = textTemplateItem.dataset.templateIndex;
                const templates = await getTextTemplates();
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

        document.addEventListener('templateBlockReady', (e) => {
            const { block, container } = e.detail;
            const onSelect = (selectedBlock) => {
                appState.selectedBlock = selectedBlock;
                document.dispatchEvent(new CustomEvent('updateSidebarView'));
            };
            const onDeselect = () => {
                appState.selectedBlock = null;
                document.dispatchEvent(new CustomEvent('updateSidebarView'));
            };
            makeInteractive(block, container, onSelect, onDeselect);
        });
    }
    
    console.log("Web Editor with Central State initialized successfully.");
});