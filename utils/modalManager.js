// /utils/modalManager.js

import { studentsDB } from '../database/students.js';

// *** УДАЛЕНО: Локальное состояние `let selectedStudentIds = [];` ***

// Получаем ссылки на все элементы модального окна
const openModalBtn = document.getElementById('open-student-modal-btn');
const studentModal = document.getElementById('student-modal');
const studentTableBody = document.querySelector('#student-table tbody');
const searchInput = document.getElementById('student-search-input');
const saveBtn = document.getElementById('save-student-selection-btn');
const cancelBtn = document.getElementById('cancel-student-selection-btn');
const selectedCountSpan = document.getElementById('selected-count');
const selectAllStudentsModalCheckbox = document.getElementById('select-all-students-modal');
const studentSelectionWarning = document.getElementById('student-selection-warning');
const nextToStep2Btn = document.getElementById('next-to-step2-btn');

function syncSelectAllModalCheckbox() {
    const allCheckboxes = [...studentTableBody.querySelectorAll('input[type="checkbox"]')];
    const allChecked = allCheckboxes.every(checkbox => checkbox.checked);
    selectAllStudentsModalCheckbox.checked = allCheckboxes.length > 0 && allChecked;
}

// *** ИЗМЕНЕНИЕ: Функция теперь принимает appState для чтения текущего выбора ***
function populateStudentTable(students, appState) {
    studentTableBody.innerHTML = '';
    students.forEach(student => {
        const row = document.createElement('tr');
        // *** ИЗМЕНЕНИЕ: Проверяем наличие ID в appState.selectedStudentIds ***
        const isChecked = appState.selectedStudentIds.includes(student.id) ? 'checked' : '';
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

function checkStudentSelectionCount() {
    const selectedCount = studentTableBody.querySelectorAll('input[type="checkbox"]:checked').length;
    studentSelectionWarning.style.display = selectedCount > 1 ? 'block' : 'none';
}

/**
 * Инициализирует всю логику модального окна выбора студентов.
 * @param {object} appState - Центральный объект состояния приложения.
 */
// *** ИЗМЕНЕНИЕ: Функция принимает appState и больше ничего не возвращает ***
export function initModalManager(appState) {
    openModalBtn.addEventListener('click', () => {
        populateStudentTable(studentsDB, appState);
        studentModal.classList.add('visible');
    });

    cancelBtn.addEventListener('click', () => studentModal.classList.remove('visible'));
    studentModal.addEventListener('click', (e) => {
        if (e.target === studentModal) studentModal.classList.remove('visible');
    });

    saveBtn.addEventListener('click', () => {
        const checkedBoxes = studentTableBody.querySelectorAll('input[type="checkbox"]:checked');
        // *** ИЗМЕНЕНИЕ: Обновляем ID студентов напрямую в appState ***
        appState.selectedStudentIds = Array.from(checkedBoxes).map(box => parseInt(box.dataset.id));
        
        selectedCountSpan.textContent = appState.selectedStudentIds.length;
        nextToStep2Btn.disabled = appState.selectedStudentIds.length === 0;
        
        studentModal.classList.remove('visible');
    });

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredStudents = studentsDB.filter(student => 
            student.name.toLowerCase().includes(searchTerm)
        );
        populateStudentTable(filteredStudents, appState);
    });

    selectAllStudentsModalCheckbox.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        studentTableBody.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = isChecked;
        });
        checkStudentSelectionCount();
    });

    studentTableBody.addEventListener('change', (e) => {
        if (e.target.matches('input[type="checkbox"]')) {
            syncSelectAllModalCheckbox();
            checkStudentSelectionCount();
        }
    });

    // *** УДАЛЕНО: `return () => selectedStudentIds;` ***
}