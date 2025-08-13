// /start.js

function getSavedProjects() {
    const projectsJSON = localStorage.getItem('my_saved_templates');
    return projectsJSON ? JSON.parse(projectsJSON) : [];
}

function saveProjects(projects) {
    localStorage.setItem('my_saved_templates', JSON.stringify(projects));
}

function renderNewProjectOptions() {
    const container = document.getElementById('new-project-options');
    if (!container) return;
    container.innerHTML = '';

    const options = [
        { id: 'blank', name: '白紙から始める' },
        { id: 'standard-filled', name: '標準 テンプレート' },
        { id: 'positive-filled', name: 'ポジティブ テンプレート' },
        { id: 'cute-filled', name: 'キュート テンプレート' }
    ];

    options.forEach(opt => {
        const card = document.createElement('a');
        card.className = 'template-card';
        card.href = 'editor.html';
        card.innerHTML = `<div class="template-card-name">${opt.name}</div>`;
        
        card.addEventListener('click', () => {
            sessionStorage.setItem('selected_template_id', opt.id);
            sessionStorage.removeItem('project_to_load_id');
        });
        
        container.appendChild(card);
    });
}

function renderSavedProjects() {
    const container = document.getElementById('saved-projects-container');
    if (!container) return;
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
            sessionStorage.removeItem('selected_template_id');
            sessionStorage.setItem('project_to_load_id', proj.id);
        });

        const actions = document.createElement('div');
        actions.className = 'project-card-actions';
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-project-btn';
        deleteBtn.textContent = '削除';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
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
    renderSavedProjects();
}

document.addEventListener('DOMContentLoaded', () => {
    renderNewProjectOptions();
    renderSavedProjects();

    const tutorialModal = document.getElementById('tutorial-modal');
    if (!tutorialModal) return;

    const openBtn = document.getElementById('open-tutorial-btn');
    const closeIcon = document.getElementById('close-tutorial-icon');
    const prevBtn = document.getElementById('prev-step-btn');
    const nextBtn = document.getElementById('next-step-btn');
    const finishBtn = document.getElementById('finish-tutorial-btn');
    const stepCounter = document.getElementById('step-counter');
    
    const steps = document.querySelectorAll('.tutorial-step');
    const totalSteps = steps.length;
    let currentStep = 1;

    function showModal() {
        tutorialModal.classList.add('visible');
        updateView();
    }

    function hideModal() {
        tutorialModal.classList.remove('visible');
        localStorage.setItem('tutorialShown', 'true');
    }

    function updateView() {
        steps.forEach(step => {
            step.classList.toggle('active', parseInt(step.dataset.step) === currentStep);
        });
        
        if (stepCounter) {
            stepCounter.textContent = `${currentStep} / ${totalSteps}`;
        }

        prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-block';
        nextBtn.style.display = currentStep === totalSteps ? 'none' : 'inline-block';
        finishBtn.style.display = currentStep === totalSteps ? 'inline-block' : 'none';
    }

    nextBtn.addEventListener('click', () => {
        if (currentStep < totalSteps) {
            currentStep++;
            updateView();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateView();
        }
    });

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            currentStep = 1;
            showModal();
        });
    }

    closeIcon.addEventListener('click', hideModal);
    finishBtn.addEventListener('click', hideModal);
    tutorialModal.addEventListener('click', (e) => {
        if (e.target === tutorialModal) {
            hideModal();
        }
    });

    if (localStorage.getItem('tutorialShown') !== 'true') {
        showModal();
    }
});