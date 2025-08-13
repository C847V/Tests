// /logic/canvasRenderer.js (Полная исправленная версия)

import { studentsDB } from '../database/students.js';
import { addStudentInfoBlock } from '../components/studentInfo.js';
import { addChartBlock } from '../components/chart.js';

/**
 * Обновляет содержимое холста для отображения данных конкретного студента.
 * Эта функция вызывается при переключении студентов.
 * @param {number} studentId - ID студента, чьи данные нужно отобразить.
 */
export function renderCanvasForStudent(studentId) {
    const canvas = document.getElementById('canvas');
    if (!canvas) return;

    const student = studentsDB.find(s => s.id === studentId);
    if (!student) {
        console.error(`Студент с ID ${studentId} не найден.`);
        return;
    }

    // --- 1. Перерисовываем блоки с информацией о студенте ---
    const studentInfoBlocks = canvas.querySelectorAll('.content-block[data-type="student-info"]');
    studentInfoBlocks.forEach(block => {
        // Читаем сохраненные опции из data-атрибута блока
        const savedOptionsString = block.dataset.options || 'name'; // По умолчанию всегда показываем имя
        const options = {};
        savedOptionsString.split(',').forEach(opt => {
            if (opt) {
                // Преобразуем 'startdate' в 'showStartdate'
                options[`show${opt.charAt(0).toUpperCase() + opt.slice(1)}`] = true;
            }
        });
        
        // Перерисовываем блок с сохраненными опциями и новым студентом
        addStudentInfoBlock({ options, selectedStudents: [student] }, block);
    });

    // --- 2. Перерисовываем блоки с графиками и статистикой ---
    const chartBlocks = canvas.querySelectorAll('.content-block[data-type="chart"]');
    chartBlocks.forEach(block => {
        // Читаем сохраненные опции из data-атрибута блока
        const savedOptions = (block.dataset.options || '').split(',').filter(Boolean);
        
        // Создаем временное состояние только с ID текущего студента
        const currentAppState = { selectedStudentIds: [studentId] };
        
        // Перерисовываем блок с сохраненными опциями и новым студентом
        addChartBlock({ options: savedOptions, appState: currentAppState }, block);
    });

    // --- 3. Обновляем имя студента в заголовках шаблонов (если они есть) ---
    // Это улучшение сделает шаблоны более "живыми"
    const studentNameElements = canvas.querySelectorAll('.standard-learner-name-01, .cute-learner-name-01, .positive-learner-name-01');
    studentNameElements.forEach(el => {
        // Проверяем, что элемент не находится внутри content-block, чтобы не трогать блоки student-info
        if (!el.closest('.content-block')) {
            el.textContent = `${student.name}`;
        }
    });

    // Блоки с качественной информацией (qualitativeInfo) и другие (текст, картинки)
    // не зависят от студента, поэтому их перерисовывать не нужно.
}