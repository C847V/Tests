// /ui/properties-panels/studentInfoPanel.js

import { addStudentInfoBlock } from '../../components/studentInfo.js';
import { studentsDB } from '../../database/students.js';

export function createStudentInfoPanel(block, appState) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group checkbox-group">
            <label><input type="checkbox" id="select-all-student-info-prop"><span>すべて選択</span></label>
            <hr class="sidebar-divider">
            <label><input type="checkbox" class="student-info-option-prop" value="name" checked disabled><span>名前</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="affiliation"><span>所属</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="dob"><span>生年月日</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="age"><span>年齢</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="startDate"><span>学習開始日</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="careLevel"><span>介護度</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="diagnosis"><span>学習診断の情報</span></label>
        </div>
        <button class="sidebar-btn" id="update-student-info-btn">更新</button>
    `;

    const updateBtn = container.querySelector('#update-student-info-btn');
    updateBtn.addEventListener('click', () => {
        const selectedStudentIds = appState.selectedStudentIds;
        if (selectedStudentIds.length === 0) {
            alert('更新する学習者が選択されていません。ステップ1に戻って学習者を選択してください。');
            return;
        }

        const options = {};
        container.querySelectorAll('.student-info-option-prop:checked').forEach(el => {
            options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
        });
        
        const selectedStudents = studentsDB.filter(s => selectedStudentIds.includes(s.id));
        // ВАЖНО: Передаем один объект, как мы исправили в прошлый раз
        addStudentInfoBlock({ options, selectedStudents }, block);
    });

    container.querySelector('#select-all-student-info-prop').addEventListener('change', (e) => {
        container.querySelectorAll('.student-info-option-prop:not(:disabled)').forEach(checkbox => {
            checkbox.checked = e.target.checked;
        });
    });

    return container;
}