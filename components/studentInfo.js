// /components/studentInfo.js

/**
 * Creates or updates a block with student information.
 * @param {object} data - An object containing { options, selectedStudents }.
 * @param {HTMLElement|null} existingBlock - Optional. The block to update.
 * @returns {HTMLElement} The created or updated block element.
 */
export function addStudentInfoBlock(data, existingBlock = null) {
    // --- ИЗМЕНЕНИЕ ЗДЕСЬ: Деструктурируем полученный объект data ---
    const { options, selectedStudents } = data;
    // -------------------------------------------------------------

    const block = existingBlock || document.createElement('div');

    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'student-info';
        block.style.height = 'auto'; // Высота будет автоматической
    }

    let contentWrapper = block.querySelector('.content-wrapper');
    if (!contentWrapper) {
        contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        block.appendChild(contentWrapper);
    }

    // Очищаем только внутреннее содержимое
    contentWrapper.innerHTML = '';
    contentWrapper.style.padding = '0'; // Убираем стандартный padding

    // Теперь эта проверка будет работать корректно
    if (!selectedStudents || selectedStudents.length === 0) {
        contentWrapper.innerHTML = '<p class="student-info-empty">学習者が選択されません。</p>';
        return block;
    }

    // Создаем контейнер для всех студентов
    const allStudentsContainer = document.createElement('div');
    allStudentsContainer.className = 'student-info-list';

    selectedStudents.forEach(student => {
        const studentContainer = document.createElement('div');
        studentContainer.className = 'student-info-item';

        let detailsHtml = '';
        if (options.showAffiliation) detailsHtml += `<div><strong>所属:</strong> ${student.affiliation || ''}</div>`;
        if (options.showDob) detailsHtml += `<div><strong>生年月日:</strong> ${student.dob || ''}</div>`;
        if (options.showAge) detailsHtml += `<div><strong>年齢:</strong> ${student.age || ''}</div>`;
        if (options.showStartDate) detailsHtml += `<div><strong>学習開始日:</strong> ${student.startDate || ''}</div>`;
        if (options.showCareLevel) detailsHtml += `<div><strong>介護度:</strong> ${student.careLevel || ''}</div>`;
        if (options.showDiagnosis) detailsHtml += `<div><strong>学習診断の情報:</strong> ${student.diagnosis || ''}</div>`;

        studentContainer.innerHTML = `
            <div class="student-info-header">
                <div class="student-info-name">${student.name}</div>
            </div>
            <div class="student-info-body">
                ${detailsHtml}
            </div>
        `;
        allStudentsContainer.appendChild(studentContainer);
    });

    contentWrapper.appendChild(allStudentsContainer);
    return block;
}