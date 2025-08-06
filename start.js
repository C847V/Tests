// /start.js

// --- Управление данными в localStorage ---

function getSavedProjects() {
    const projectsJSON = localStorage.getItem('my_saved_templates');
    return projectsJSON ? JSON.parse(projectsJSON) : [];
}

function saveProjects(projects) {
    localStorage.setItem('my_saved_templates', JSON.stringify(projects));
}

// --- Рендеринг (отображение) элементов на странице ---

function renderNewProjectOptions() {
    const container = document.getElementById('new-project-options');
    container.innerHTML = ''; // Очищаем на всякий случай

    const options = [
        { id: 'blank', name: '白紙から始める' }, // Начать с чистого листа
        { id: 'standard-filled', name: '標準 テンプレート' },
        { id: 'positive-filled', name: 'ポジティブ テンプレート' },
        { id: 'cute-filled', name: 'キュート テンプレート' }
    ];

    options.forEach(opt => {
        const card = document.createElement('a');
        card.className = 'template-card';
        card.href = 'editor.html'; // Все кнопки ведут в редактор
        card.innerHTML = `<div class="template-card-name">${opt.name}</div>`;
        
        card.addEventListener('click', (e) => {
            // Перед переходом сохраняем выбор во временное хранилище
            sessionStorage.setItem('selected_template_id', opt.id);
        });
        
        container.appendChild(card);
    });
}

function renderSavedProjects() {
    const container = document.getElementById('saved-projects-container');
    container.innerHTML = '';
    const projects = getSavedProjects();

    if (projects.length === 0) {
        container.innerHTML = `<div class="empty-projects-message">保存したプロジェクトはまだありません。</div>`;
        return;
    }

    projects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'project-card';
        
        const link = document.createElement('a');
        link.href = 'editor.html';
        link.style.textDecoration = 'none';
        link.style.color = 'inherit';
        link.innerHTML = `
            <div class="project-card-name">${proj.name}</div>
            <div class="project-card-date">保存日: ${new Date(proj.savedAt).toLocaleString()}</div>
        `;
        link.addEventListener('click', () => {
            // Сохраняем ID проекта для загрузки в редакторе
            sessionStorage.setItem('project_to_load_id', proj.id);
        });

        const actions = document.createElement('div');
        actions.className = 'project-card-actions';
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-project-btn';
        deleteBtn.textContent = '削除';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Предотвращаем переход по ссылке
            if (confirm(`「${proj.name}」を本当に削除しますか？`)) {
                deleteProject(proj.id);
            }
        });

        actions.appendChild(deleteBtn);
        card.appendChild(link);
        card.appendChild(actions);
        container.appendChild(card);
    });
}

function deleteProject(projectId) {
    let projects = getSavedProjects();
    projects = projects.filter(p => p.id !== projectId);
    saveProjects(projects);
    renderSavedProjects(); // Перерисовываем список
}

// --- Инициализация страницы ---

document.addEventListener('DOMContentLoaded', () => {
    renderNewProjectOptions();
    renderSavedProjects();
});