// /components/studentInfo.js (Компонентная версия)
import { BaseBlock } from './BaseBlock.js';
import { studentsDB } from '../database/students.js';

export class StudentInfoBlock extends BaseBlock {
    renderContent(dataForBlock) {
        const { options, appState = { selectedStudentIds: [] } } = dataForBlock;
        const selectedStudents = studentsDB.filter(s => appState.selectedStudentIds.includes(s.id));

        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        contentWrapper.style.padding = '0';

        if (selectedStudents.length === 0) {
            contentWrapper.innerHTML = '<p class="student-info-empty">学習者が選択されていません。</p>';
            return contentWrapper;
        }

        const allStudentsContainer = document.createElement('div');
        allStudentsContainer.className = 'student-info-list';

        selectedStudents.forEach(student => {
            const studentContainer = document.createElement('div');
            studentContainer.className = 'student-info-item';
            let detailsHtml = '';
            if (options.showDiagnosis) {
                let dateInfo = '';
                if (options.showStartDate) dateInfo = `<div><strong>学習開始日:</strong> ${student.startDate || ''}</div>`;
                else if (options.showTestDate) dateInfo = `<div><strong>学習開始時の検査日:</strong> ${student.testDate || ''}</div>`;
                detailsHtml += `<div><strong>学習診断の情報:</strong><div class="student-info-nested">${dateInfo}</div></div>`;
            }
            studentContainer.innerHTML = `<div class="student-info-header"><div class="student-info-name">${student.name}</div></div><div class="student-info-body">${detailsHtml}</div>`;
            allStudentsContainer.appendChild(studentContainer);
        });

        contentWrapper.appendChild(allStudentsContainer);
        return contentWrapper;
    }
}