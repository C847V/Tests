// /components/studentInfo.js

/**
 * Creates or updates a block with student information.
 * @param {object} options - Contains which fields to display.
 * @param {Array} selectedStudents - Array of student objects from the database.
 * @param {HTMLElement|null} existingBlock - Optional. The block to update.
 * @returns {HTMLElement} The created block element.
 */
export function addStudentInfoBlock(options, selectedStudents, existingBlock = null) {
    const block = existingBlock || document.createElement('div');
    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'student-info';
    }

    // Очищаем старое содержимое
    block.innerHTML = '';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    const studentList = document.createElement('ul');
    studentList.className = 'student-info-list';

    selectedStudents.forEach(student => {
        const studentCard = document.createElement('li');
        studentCard.className = 'student-info-card';

        // Имя студента всегда отображается здесь
        let cardHtml = `<strong>${student.name} (${student.name_en || ''})</strong>`;
        
        const detailsContainer = document.createElement('div');
        detailsContainer.className = 'student-details';

        const info = [];
        // ИЗМЕНЕНИЕ: Эта строка удалена, так как имя теперь всегда включено и отображается выше.
        // if (options.showName) info.push(`<span><strong>名前:</strong> ${student.name}</span>`);
        if (options.showAffiliation) info.push(`<span><strong>所属:</strong> ${student.affiliation}</span>`);
        if (options.showDob) info.push(`<span><strong>生年月日:</strong> ${student.dob}</span>`);
        if (options.showAge) info.push(`<span><strong>年齢:</strong> ${student.age}</span>`);
        if (options.showStartDate) info.push(`<span><strong>学習開始日:</strong> ${student.startDate || 'N/A'}</span>`);
        if (options.showCareLevel) info.push(`<span><strong>介護度:</strong> ${student.careLevel || 'N/A'}</span>`);
        if (options.showDiagnosis) info.push(`<span><strong>学習診断:</strong> ${student.diagnosis || 'N/A'}</span>`);
        
        detailsContainer.innerHTML = info.join('');
        
        studentCard.innerHTML = cardHtml;
        studentCard.appendChild(detailsContainer);
        studentList.appendChild(studentCard);
    });

    contentWrapper.appendChild(studentList);
    block.appendChild(contentWrapper);
    
    return block;
}