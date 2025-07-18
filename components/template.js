// /components/template.js

// --- DATA ---

function getPageTemplates() {
    return [
        { name: '標準', path: 'templates/standard.html' },
    ];
}

function getColorSchemes() {
    return [
        {
            name: 'Default',
            previewColor: '#49BCEE',
            variables: {
                '--template-primary': '#49BCEE',
                '--template-secondary': '#F39C79',
                '--template-accent': '#008ACE',
                '--template-light-text': 'white',
                '--template-dark-text': '#333',
            }
        },
        {
            name: 'Forest',
            previewColor: '#27ae60',
            variables: {
                '--template-primary': '#2ecc71',
                '--template-secondary': '#f1c40f',
                '--template-accent': '#27ae60',
                '--template-light-text': 'white',
                '--template-dark-text': '#333',
            }
        },
        {
            name: 'Sunset',
            previewColor: '#e74c3c',
            variables: {
                '--template-primary': '#e74c3c',
                '--template-secondary': '#9b59b6',
                '--template-accent': '#c0392b',
                '--template-light-text': 'white',
                '--template-dark-text': '#333',
            }
        }
    ];
}


// --- CORE FUNCTIONS ---

async function applyPageTemplate(path, canvas) {
    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`Failed to load template: ${response.statusText}`);
        
        const htmlText = await response.text();
        
        canvas.innerHTML = '';
        canvas.classList.add('template-mode');
        
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'template-content';
        contentWrapper.innerHTML = htmlText;
        canvas.appendChild(contentWrapper);

        const defaultScheme = getColorSchemes()[0];
        applyColorScheme(contentWrapper.firstElementChild, defaultScheme.variables);
        
        document.querySelectorAll('#template-color-scheme-selector .theme-option').forEach((opt, index) => {
            opt.classList.toggle('active', index === 0);
        });

        // ИЗМЕНЕНИЕ: Показываем секцию выбора цвета для шаблона
        document.getElementById('template-color-scheme-section').style.display = 'block';

    } catch (error) {
        console.error('Error applying page template:', error);
        alert('Не удалось загрузить шаблон.');
    }
}

function applyColorScheme(element, variables) {
    if (!element) return;
    for (const [key, value] of Object.entries(variables)) {
        element.style.setProperty(key, value);
    }
}


// --- INITIALIZATION ---

export function initTemplateManager(canvas) {
    const canvasThemeOptions = document.querySelectorAll('#canvas-theme-selector .theme-option');
    const pageTemplatesContainer = document.getElementById('page-templates-container');
    const colorSchemeContainer = document.getElementById('template-color-scheme-selector');
    const colorSchemeSection = document.getElementById('template-color-scheme-section'); // Получаем ссылку на секцию

    // 1. Инициализация выбора шаблона страницы
    if (pageTemplatesContainer) {
        const templates = getPageTemplates();
        templates.forEach(template => {
            const button = document.createElement('button');
            button.className = 'page-template-btn';
            button.textContent = template.name;
            button.addEventListener('click', () => {
                if (confirm(`Применить шаблон "${template.name}"? Все текущее содержимое холста будет удалено.`)) {
                    canvasThemeOptions.forEach(opt => opt.classList.remove('active'));
                    applyPageTemplate(template.path, canvas);
                }
            });
            pageTemplatesContainer.appendChild(button);
        });
    }

    // 2. Инициализация выбора цветовой схемы для шаблона
    if (colorSchemeContainer) {
        const schemes = getColorSchemes();
        schemes.forEach(scheme => {
            const option = document.createElement('div');
            option.className = 'theme-option';
            option.style.backgroundColor = scheme.previewColor;
            option.title = scheme.name;
            
            option.addEventListener('click', () => {
                const templateRoot = canvas.querySelector('.template-content > div');
                if (!templateRoot) {
                    alert('Сначала примените шаблон страницы, чтобы изменить его цветовую схему.');
                    return;
                }
                
                colorSchemeContainer.querySelectorAll('.theme-option').forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');

                applyColorScheme(templateRoot, scheme.variables);
            });
            colorSchemeContainer.appendChild(option);
        });
    }

    // 3. Инициализация выбора темы для ПУСТОГО холста
    canvasThemeOptions.forEach(option => {
        option.addEventListener('click', () => {
            // ИЗМЕНЕНИЕ: Скрываем секцию выбора цвета для шаблона
            if (colorSchemeSection) {
                colorSchemeSection.style.display = 'none';
            }
            
            colorSchemeContainer.querySelectorAll('.theme-option').forEach(opt => opt.classList.remove('active'));
            
            canvasThemeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            canvas.classList.remove('template-mode');
            canvas.style.backgroundColor = option.dataset.color;
            canvas.innerHTML = '';
        });
    });

    // 4. Устанавливаем состояние по умолчанию при загрузке
    const defaultCanvasTheme = document.querySelector('#canvas-theme-selector .theme-option.active');
    if (defaultCanvasTheme) {
        canvas.style.backgroundColor = defaultCanvasTheme.dataset.color;
    }
}