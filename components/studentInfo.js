// /components/studentInfo.js

/**
 * Creates a block with student information.
 * @param {object} options - Contains which fields to display.
 * @param {Array} selectedStudents - Array of student objects from the database.
 * @returns {HTMLElement} The created block element.
 */
export function addStudentInfoBlock(options, selectedStudents) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.style.width = '90%'; // Student info usually takes more space
    
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';

    let html = '<ul>';
    selectedStudents.forEach(student => {
        html += `<li><strong>${student.name}</strong>: `;
        const info = [];
        if (options.showAffiliation) info.push(`所属: ${student.affiliation}`);
        if (options.showDob) info.push(`生年月日: ${student.dob}`);
        if (options.showAge) info.push(`年齢: ${student.age}`);
        if (options.showStartDate) info.push(`学習開始日: ${student.startDate || 'N/A'}`);
        if (options.showCareLevel) info.push(`介護度: ${student.careLevel || 'N/A'}`);
        if (options.showDiagnosis) info.push(`学習診断: ${student.diagnosis || 'N/A'}`);
        html += info.join(', ');
        html += '</li>';
    });
    html += '</ul>';

    contentWrapper.innerHTML = html;
    block.appendChild(contentWrapper);
    
    return block;
}