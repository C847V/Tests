// /utils/modalManager.js (Отрефакторенная версия)

import { state } from '../logic/stateManager.js';
import { studentsDB } from '../database/students.js';

export function initModalManager() {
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
    const selectedStudentsContainer = document.getElementById('selected-students-container');

    function syncSelectAllModalCheckbox() {
        const allCheckboxes = [...studentTableBody.querySelectorAll('input[type="checkbox"]')];
        const allChecked = allCheckboxes.every(checkbox => checkbox.checked);
        selectAllStudentsModalCheckbox.checked = allCheckboxes.length > 0 && allChecked;
    }

    function populateStudentTable(students) {
        const { selectedStudentIds } = state.getState(); // Получаем актуальные данные из state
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

    function checkStudentSelectionCount() {
        const selectedCount = studentTableBody.querySelectorAll('input[type="checkbox"]:checked').length;
        studentSelectionWarning.style.display = selectedCount > 1 ? 'block' : 'none';
    }

    function updateSelectedStudentsDisplay() {
        const { selectedStudentIds } = state.getState(); // Получаем актуальные данные из state
        selectedStudentsContainer.innerHTML = '';
        if (selectedStudentIds.length === 0) {
            selectedStudentsContainer.innerHTML = `<p class="empty-student-list-message">まだ学習者が選択されていません</p>`;
        } else {
            const title = document.createElement('h4');
            title.className = 'selected-students-title';
            title.textContent = '選択中の学習者';
            const list = document.createElement('ul');
            list.className = 'selected-students-list';
            selectedStudentIds.forEach(studentId => {
                const student = studentsDB.find(s => s.id === studentId);
                if (student) {
                    const studentItem = document.createElement('li');
                    studentItem.className = 'selected-student-item';
                    studentItem.innerHTML = `<span>${student.name}</span><button class="remove-student-btn" data-id="${student.id}" title="${student.name}さんを削除">×</button>`;
                    list.appendChild(studentItem);
                }
            });
            selectedStudentsContainer.appendChild(title);
            selectedStudentsContainer.appendChild(list);
        }
        selectedCountSpan.textContent = selectedStudentIds.length;
        nextToStep2Btn.disabled = selectedStudentIds.length === 0;
    }

    // Подписываемся на изменения state, чтобы UI всегда был актуальным
    state.subscribe(updateSelectedStudentsDisplay);
    updateSelectedStudentsDisplay(); // Первоначальный рендер

    openModalBtn.addEventListener('click', () => {
        populateStudentTable(studentsDB);
        studentModal.classList.add('visible');
    });

    cancelBtn.addEventListener('click', () => studentModal.classList.remove('visible'));
    studentModal.addEventListener('click', (e) => {
        if (e.target === studentModal) studentModal.classList.remove('visible');
    });

    saveBtn.addEventListener('click', () => {
        const checkedBoxes = studentTableBody.querySelectorAll('input[type="checkbox"]:checked');
        const selectedIds = Array.from(checkedBoxes).map(box => parseInt(box.dataset.id));
        state.setSelectedStudentIds(selectedIds); // Обновляем данные через stateManager
        studentModal.classList.remove('visible');
    });

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredStudents = studentsDB.filter(student => student.name.toLowerCase().includes(searchTerm));
        populateStudentTable(filteredStudents);
    });

    selectAllStudentsModalCheckbox.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        studentTableBody.querySelectorAll('input[type="checkbox"]').forEach(checkbox => checkbox.checked = isChecked);
        checkStudentSelectionCount();
    });

    studentTableBody.addEventListener('change', (e) => {
        if (e.target.matches('input[type="checkbox"]')) {
            syncSelectAllModalCheckbox();
            checkStudentSelectionCount();
        }
    });

    selectedStudentsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-student-btn')) {
            const studentIdToRemove = parseInt(e.target.dataset.id);
            const { selectedStudentIds } = state.getState();
            const newIds = selectedStudentIds.filter(id => id !== studentIdToRemove);
            state.setSelectedStudentIds(newIds); // Обновляем данные через stateManager
        }
    });
}