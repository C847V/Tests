// /components/studentInfo.js

/**
 * Creates a block with student information, displayed as a list of cards.
 * @param {object} options - Contains which fields to display.
 * @param {Array} selectedStudents - Array of student objects from the database.
 * @returns {HTMLElement} The created block element.
 */
export function addStudentInfoBlock(options, selectedStudents) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'student-info'; // Добавим тип для будущих улучшений

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    // Создаем список <ul>, который будет содержать карточки студентов
    const studentList = document.createElement('ul');
    studentList.className = 'student-info-list';

    // Для каждого выбранного студента создаем свою карточку <li>
    selectedStudents.forEach(student => {
        const studentCard = document.createElement('li');
        studentCard.className = 'student-info-card';

        // Формируем HTML для одной карточки
        let cardHtml = `<strong>${student.name} (${student.name_en || ''})</strong>`;
        
        const detailsContainer = document.createElement('div');
        detailsContainer.className = 'student-details';

        const info = [];
        // Собираем все выбранные поля в массив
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