// /editor.js (Финальная версия с исправлением производительности)

import { state } from './logic/stateManager.js';
import { studentsDB } from './database/students.js';
import { TextBlock, DividerBlock, getTextTemplates } from './components/text.js';
import { ImageBlock, initImageHandling } from './components/image.js';
import { StudentInfoBlock } from './components/studentInfo.js';
import { QualitativeInfoBlock } from './components/qualitativeInfo.js';
import { ChartBlock } from './components/chart.js';
import { initPageTemplateSelector } from './components/template.js';
import { initExportManager } from './utils/export.js';
import { initPowerPointExportManager } from './utils/exportPP.js';
import { initTooltips, initTextPreviewTooltips } from './utils/tooltip.js';
import { initStepManager } from './utils/stepManager.js';
import { initModalManager } from './utils/modalManager.js';
import { initSidebarManager } from './utils/sidebarManager.js';
import { initProjectManager, loadProjectById } from './logic/projectManager.js';

document.addEventListener('DOMContentLoaded', async () => {
    const canvas = document.getElementById('canvas');
    const sidebar = document.querySelector('.sidebar');

    const blockClassMap = {
        'text': TextBlock, 'divider': DividerBlock, 'image': ImageBlock,
        'student-info': StudentInfoBlock, 'qualitative-info': QualitativeInfoBlock, 'chart': ChartBlock
    };

    function render() {
        const blockContainer = canvas.querySelector('.tpl-article') || canvas;
        const { activeStudentIndex, selectedStudentIds, selectedBlockId } = state.getState();
        const pageBlocks = state.getBlocksForCurrentStudent();
        
        const existingBlocks = new Map();
        blockContainer.querySelectorAll('.content-block').forEach(el => {
            existingBlocks.set(el.id, el);
        });

        pageBlocks.forEach(blockData => {
            const BlockComponent = blockClassMap[blockData.type];
            if (!BlockComponent) return;

            let dataForBlock = { ...blockData.data };
            const activeStudentId = selectedStudentIds[activeStudentIndex];
            if (activeStudentId && (blockData.type === 'chart' || blockData.type === 'student-info')) {
                dataForBlock.appState = { selectedStudentIds: [activeStudentId] };
            }

            const existing = existingBlocks.get(blockData.id);
            if (existing && Number(existing.dataset.version) === (blockData.version || 0) && existing.dataset.type === blockData.type) {
                // Обновляем только выделение и класс ширины без полной перерисовки
                if (blockData.id === selectedBlockId) existing.classList.add('selected');
                else existing.classList.remove('selected');

                // Применение widthClass
                existing.classList.remove('full-width', 'half-width');
                if (blockData.widthClass) {
                    existing.classList.add(blockData.widthClass);
                    existing.style.width = '';
                } else {
                    // Возврат к явной ширине
                    const width = (blockData.size && blockData.size.width) ? blockData.size.width : '300px';
                    existing.style.width = width;
                }

                existingBlocks.delete(blockData.id);
                return;
            }

            const instance = new BlockComponent(blockData);
            const newEl = instance.render(dataForBlock, blockContainer);
            newEl.dataset.version = String(blockData.version || 0);
            newEl.dataset.type = blockData.type;
            // Ensure element knows its id for property panels
            newEl.dataset.id = blockData.id;
            if (blockData.id === selectedBlockId) newEl.classList.add('selected');

            if (!existing) {
                blockContainer.appendChild(newEl);
            } else {
                // --- НАЧАЛО ИЗМЕНЕНИЙ (ШАГ 1) ---
                const parent = existing.parentNode;
                if (parent === blockContainer) {
                    // Элемент на месте, можно безопасно заменить
                    blockContainer.replaceChild(newEl, existing);
                } else if (parent) {
                    // Элемент был перемещен, но все еще в DOM. Используем более надежный метод.
                    existing.replaceWith(newEl);
                } else {
                    // Элемент был полностью удален из DOM. Просто добавляем новый.
                    blockContainer.appendChild(newEl);
                }
                existingBlocks.delete(blockData.id);
                // --- КОНЕЦ ИЗМЕНЕНИЙ (ШАГ 1) ---
            }
        });

        // --- НАЧАЛО ИЗМЕНЕНИЙ (ШАГ 1 - УЛУЧШЕНИЕ) ---
        // Удаляем блоки, которых больше нет (проверяем родителя на всякий случай)
        existingBlocks.forEach(blockToRemove => {
            if (blockToRemove && blockToRemove.parentNode === blockContainer) {
                blockToRemove.remove();
            } else if (blockToRemove && blockToRemove.parentNode) {
                // Если блок был перемещен, но его все еще нужно удалить
                blockToRemove.parentNode.removeChild(blockToRemove);
            }
        });
        // --- КОНЕЦ ИЗМЕНЕНИЙ (ШАГ 1 - УЛУЧШЕНИЕ) ---

        const activeStudentId = selectedStudentIds[activeStudentIndex];
        const student = studentsDB.find(s => s.id === activeStudentId);
        if (student) {
            const studentNameElements = canvas.querySelectorAll('.standard-learner-name-01, .cute-learner-name-01, .positive-learner-name-01');
            studentNameElements.forEach(el => {
                if (!el.closest('.content-block')) el.textContent = `${student.name}`;
            });
        }
        
        updateSidebarCounters();
        updateStudentSwitcher();
    }

    state.subscribe(render);

    const stepManager = initStepManager();
    initModalManager();
    initSidebarManager();
    initPageTemplateSelector();
    initExportManager();
    initPowerPointExportManager();
    initImageHandling((type, data) => addNewBlock(type, data));
    initTooltips();
    initChartAddPanelLimiter();
    initProjectManager();
    initializeEventListeners();

    await populateTemplateAccordions();

    const projectIdToLoad = sessionStorage.getItem('project_to_load_id');
    if (projectIdToLoad) {
        await loadProjectById(projectIdToLoad);
        sessionStorage.removeItem('project_to_load_id');
    } else {
        const selectedTemplateId = sessionStorage.getItem('selected_template_id');
        if (selectedTemplateId && selectedTemplateId !== 'blank') {
            const templateButton = document.querySelector(`.page-template-btn[data-template-id="${selectedTemplateId}"]`);
            if (templateButton) templateButton.click();
            sessionStorage.removeItem('selected_template_id');
        }
    }
    
    stepManager.goToStep(1);

    function addNewBlock(type, data) {
        const blockContainer = canvas.querySelector('.tpl-article') || canvas;
        const newBlockData = {
            id: `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: type,
            position: { top: `${(blockContainer.clientHeight / 2) - 75}px`, left: `${(blockContainer.clientWidth / 2) - 150}px` },
            size: { width: '300px', height: 'auto' },
            data: data,
            widthClass: null
        };
        state.addBlock(newBlockData);
        if (type === 'text' || type === 'divider') {
            state.setSelectedBlockId(newBlockData.id);
        }
    }

    function initChartAddPanelLimiter() {
        const chartsContainer = document.getElementById('charts-container');
        if (!chartsContainer) return;
        const limitInput = chartsContainer.querySelector('#chart-number-input');
        if (!limitInput) return;

        const mmFabCheckboxes = Array.from(chartsContainer.querySelectorAll(
            'input[type="checkbox"][value="fab-table"],\
             input[type="checkbox"][value="mmse-table"],\
             input[type="checkbox"][value="fab-graph"],\
             input[type="checkbox"][value="mmse-graph"]'
        ));

        const isTable = (val) => val === 'fab-table' || val === 'mmse-table';

        const applyRules = () => {
            const maxSel = Math.min(3, Math.max(1, parseInt(limitInput.value, 10) || 2));
            // Enable all among FAB/MMSE first
            mmFabCheckboxes.forEach(cb => { cb.disabled = false; });

            if (maxSel === 1) {
                // Only tables allowed
                mmFabCheckboxes.forEach(cb => {
                    const allowed = isTable(cb.value);
                    if (!allowed) {
                        cb.disabled = true;
                        cb.checked = false;
                    }
                });
            }

            // Enforce cap among FAB/MMSE
            const checkedMMFAB = mmFabCheckboxes.filter(cb => cb.checked);
            if (checkedMMFAB.length > maxSel) {
                checkedMMFAB.slice(maxSel).forEach(cb => cb.checked = false);
            }
            const nowChecked = mmFabCheckboxes.filter(cb => cb.checked).length;
            if (nowChecked >= maxSel) {
                mmFabCheckboxes.forEach(cb => { if (!cb.checked) cb.disabled = true; });
            }
        };

        chartsContainer.addEventListener('change', (e) => {
            if (!e.target) return;
            const t = e.target;
            if (t.id === 'chart-number-input' || (t.matches && t.matches('input[type="checkbox"]'))) {
                applyRules();
            }
        });

        applyRules();
    }

    function updateSidebarCounters() {
        const counters = document.querySelectorAll('.block-counter');
        const pageBlocks = state.getBlocksForCurrentStudent();
        counters.forEach(counter => {
            const blockType = counter.dataset.type;
            if (!blockType) return;
            let count = pageBlocks.filter(b => b.type === blockType || (blockType === 'text' && b.type === 'divider')).length;
            counter.textContent = count > 0 ? count : '';
        });
    }

    function updateStudentSwitcher() {
        const studentSwitcherPanel = document.getElementById('student-switcher-panel');
        const { selectedStudentIds, activeStudentIndex } = state.getState();
        if (selectedStudentIds.length > 1) {
            studentSwitcherPanel.style.display = 'flex';
            const currentStudent = studentsDB.find(s => s.id === selectedStudentIds[activeStudentIndex]);
            if (currentStudent) document.getElementById('current-student-name').textContent = currentStudent.name;
            document.getElementById('current-student-index').textContent = activeStudentIndex + 1;
            document.getElementById('total-students-count').textContent = selectedStudentIds.length;
            document.getElementById('prev-student-btn').disabled = activeStudentIndex === 0;
            document.getElementById('next-student-btn').disabled = activeStudentIndex === selectedStudentIds.length - 1;
        } else {
            studentSwitcherPanel.style.display = 'none';
        }
    }

    async function populateTemplateAccordions() {
        const textContainer = document.getElementById('text-templates-container');
        if (textContainer) {
            const templates = await getTextTemplates();
            templates.forEach((template, index) => {
                const item = document.createElement('div');
                item.className = 'template-list-item';
                item.textContent = template.name;
                item.dataset.templateIndex = String(index);
                item.addEventListener('dblclick', () => {
                    const type = template.creator === 'addDividerBlock' ? 'divider' : 'text';
                    addNewBlock(type, template.data);
                });
                textContainer.appendChild(item);
            });
            initTextPreviewTooltips(textContainer, templates);
        }
    }

    function initializeEventListeners() {
        document.getElementById('next-to-step2-btn').addEventListener('click', () => stepManager.goToStep(2));
        document.getElementById('back-to-step1-btn').addEventListener('click', () => stepManager.goToStep(1));
        document.getElementById('next-to-step3-btn').addEventListener('click', () => stepManager.goToStep(3));
        document.getElementById('back-to-step2-btn').addEventListener('click', () => stepManager.goToStep(2));
        document.getElementById('next-to-step4-btn').addEventListener('click', () => stepManager.goToStep(4));
        document.getElementById('back-to-step3-btn').addEventListener('click', () => stepManager.goToStep(3));

        document.getElementById('prev-student-btn').addEventListener('click', () => state.setActiveStudentIndex(state.getState().activeStudentIndex - 1));
        document.getElementById('next-student-btn').addEventListener('click', () => state.setActiveStudentIndex(state.getState().activeStudentIndex + 1));


         // --- НАЧАЛО ИЗМЕНЕНИЙ: Логика для "Выбрать все" в блоке 定性情報 ---
         const qualitativeOptionsContainer = document.getElementById('qualitative-info-options');
         if (qualitativeOptionsContainer) {
             const selectAllCheckbox = qualitativeOptionsContainer.querySelector('#select-all-qualitative');
             const optionCheckboxes = qualitativeOptionsContainer.querySelectorAll('.qualitative-option');
 
             if (selectAllCheckbox && optionCheckboxes.length > 0) {
                 // 1. При клике на "Выбрать все", отмечаем/снимаем все остальные
                 selectAllCheckbox.addEventListener('change', (e) => {
                     const isChecked = e.target.checked;
                     optionCheckboxes.forEach(checkbox => {
                         checkbox.checked = isChecked;
                     });
                 });
 
                 // 2. Если один из дочерних чекбоксов меняется, обновляем состояние "Выбрать все"
                 optionCheckboxes.forEach(checkbox => {
                     checkbox.addEventListener('change', () => {
                         // Проверяем, все ли дочерние чекбоксы сейчас выбраны
                         const allChecked = [...optionCheckboxes].every(cb => cb.checked);
                         selectAllCheckbox.checked = allChecked;
                     });
                 });
             }
         }
         // --- КОНЕЦ ИЗМЕНЕНИЙ ---
 
         sidebar.addEventListener('click', (e) => {
             const groupHeader = e.target.closest('.group-header');
             if (groupHeader) groupHeader.parentElement.classList.toggle('active');
 
             const addStudentBtn = e.target.closest('#add-student-info-btn');
             if (addStudentBtn) {
                 const options = { showName: true };
                 const dateType = document.querySelector('#student-info-options input[name="diagnosis-date-type"]:checked')?.value;
                 if (dateType) {
                     options.showDiagnosis = true;
                     if (dateType === 'startDate') options.showStartDate = true;
                     if (dateType === 'testDate') options.showTestDate = true;
                 }
                 addNewBlock('student-info', { options });
             }
             
             const addQualitativeBtn = e.target.closest('#add-qualitative-info-btn');
             if (addQualitativeBtn) {
                 const options = {};
                 document.querySelectorAll('#qualitative-info-options .qualitative-option:checked').forEach(el => {
                     options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
                 });
                 const month = document.getElementById('qualitative-month-input').value;
                 addNewBlock('qualitative-info', { options, month });
             }
 
             const addChartBtn = e.target.closest('#add-chart-btn');
             if (addChartBtn) {
                 const selectedOptions = Array.from(document.querySelectorAll('#charts-container input:checked')).map(cb => cb.value);
                 const month = document.getElementById('chart-month-input').value;
                 if (selectedOptions.length > 0) {
                     addNewBlock('chart', { options: selectedOptions, month: month });
                 }
             }
         });
 
         document.addEventListener('keydown', (e) => {
             const { selectedBlockId } = state.getState();
             if ((e.key === 'Delete' || e.key === 'Backspace') && selectedBlockId && !e.target.isContentEditable) {
                 e.preventDefault();
                 state.deleteBlock(selectedBlockId);
             }
         });
 
         document.addEventListener('updateBlockData', (e) => {
             const { blockId, newData } = e.detail;
             const updates = {};
             if (Object.prototype.hasOwnProperty.call(newData, 'type')) {
                 updates.type = newData.type;
                 delete newData.type;
             }
             if (newData.widthClass !== undefined) {
                 updates.widthClass = newData.widthClass;
             }
             if (Object.keys(newData).length > 0) {
                 updates.data = newData;
             }
             state.updateBlock(blockId, updates);
         });
         
         document.addEventListener('updateBlockPosition', (e) => {
            const { blockId, newPosition, newSize } = e.detail;
            const updates = {};
            if (newPosition) {
                updates.position = newPosition;
            }
            if (newSize) {
                updates.size = newSize;
                // Сбрасываем класс ширины, ТОЛЬКО если ширина действительно была изменена
                // (newSize.width будет пустой строкой при изменении высоты full-width блока)
                if (newSize.width) {
                    updates.widthClass = null;
                }
            }
            state.updateBlock(blockId, updates);
        });
        // --- КОНЕЦ ИЗМЕНЕНИЙ ---
        
        document.addEventListener('deleteBlockRequest', (e) => state.deleteBlock(e.detail.blockId));
    }
});