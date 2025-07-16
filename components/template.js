// /components/template.js

export function initTemplateManager(canvas) {
    const themeOptions = document.querySelectorAll('.theme-option');

    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            themeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            const color = option.dataset.color;
            // ИСПРАВЛЕНО: Применяем цвет к переданному элементу canvas
            canvas.style.backgroundColor = color;
        });
    });

    // Устанавливаем цвет по умолчанию при загрузке
    const defaultOption = document.querySelector('.theme-option.active');
    if (defaultOption) {
        canvas.style.backgroundColor = defaultOption.dataset.color;
    }
}