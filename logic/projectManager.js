// /logic/projectManager.js

import { state } from './stateManager.js';
// --- ИЗМЕНЕНИЕ: Импортируем наш "очиститель" ---
import { sanitizeBlocksForTemplate } from './templateSanitizer.js';

// Главная и единственная функция сохранения
async function saveProject() {
    const projectName = prompt("プロジェクト名を入力してください:", "無題のプロジェクト");
    if (!projectName || projectName.trim() === "") return;

    alert("プロジェクトを保存しています...");

    // 1. Берем макет текущего студента КАК ЕСТЬ, со всеми данными
    const currentBlocksLayout = state.getBlocksForCurrentStudent();
    
    // --- ИЗМЕНЕНИЕ: "Очищаем" макет перед сохранением, создавая "болванки" ---
    const sanitizedBlocksLayout = sanitizeBlocksForTemplate(currentBlocksLayout);
    
    // 2. Получаем структуру фона
    const canvas = document.getElementById('canvas');
    const templateRoot = canvas.querySelector('[id$="-filled"]');
    let structure = {};
    let backgroundTemplateName = 'blank';
    if (templateRoot) {
        backgroundTemplateName = templateRoot.id;
        structure = {
            root_start: templateRoot.outerHTML.split(templateRoot.innerHTML)[0],
            header: templateRoot.querySelector('header')?.outerHTML || '',
            footer: templateRoot.querySelector('footer')?.outerHTML || '',
            root_end: '</div>'
        };
    }

    // 3. Собираем объект для сохранения. Он содержит только МАКЕТ.
    const newProject = {
        id: `proj_${Date.now()}`,
        name: projectName,
        savedAt: new Date().toISOString(),
        backgroundTemplateName: backgroundTemplateName,
        templateData: {
            structure: structure,
            blocks: sanitizedBlocksLayout, // Сохраняем "очищенный" макет!
        }
    };

    // 4. Сохраняем в localStorage
    const projectsJSON = localStorage.getItem('my_saved_templates');
    const projects = projectsJSON ? JSON.parse(projectsJSON) : [];
    projects.unshift(newProject);

    try {
        localStorage.setItem('my_saved_templates', JSON.stringify(projects));
        alert(`プロジェクト「${projectName}」が保存されました。`);
    } catch (e) {
        console.error("Ошибка сохранения в localStorage:", e);
        alert("保存に失敗しました。");
    }
}

// Загрузчик будет применять сохраненный макет к новым студентам
export async function loadProjectById(projectId) {
    const canvas = document.getElementById('canvas');
    const projectsJSON = localStorage.getItem('my_saved_templates');
    const projects = projectsJSON ? JSON.parse(projectsJSON) : [];
    const projectToLoad = projects.find(p => p.id === projectId);

    if (!projectToLoad) {
        alert('保存したプロジェクトの読み込みに失敗しました。');
        return;
    }

    const templateData = projectToLoad.templateData;
    canvas.innerHTML = '';
    
    if (projectToLoad.backgroundTemplateName && projectToLoad.backgroundTemplateName !== 'blank') {
        canvas.classList.add('template-mode');
        const templateHTML = `
            ${templateData.structure.root_start || ''}
                ${templateData.structure.header || ''}
                <article class="tpl-article" style="position: relative;"></article>
                ${templateData.structure.footer || ''}
            ${templateData.structure.root_end || ''}
        `;
        canvas.insertAdjacentHTML('beforeend', templateHTML);
    }

    // Применяем сохраненный макет ко всем выбранным студентам
    state.applyTemplateToSelectedStudents(templateData.blocks || []);
}

export function initProjectManager() {
    const saveBtn = document.getElementById('save-project-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveProject);
    }
}