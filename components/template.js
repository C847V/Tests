export function initTemplateManager() {
    const themeOptions = document.querySelectorAll('.theme-option');
    const root = document.documentElement; // Получаем <html>

    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            themeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            // ИСПРАВЛЕНО: Устанавливаем CSS переменную для основного цвета
            const color = option.dataset.color;
            root.style.setProperty('--primary-color', color);
        });
    });
}