export function initTemplateManager() {
    const themeOptions = document.querySelectorAll('.theme-option');
    const canvas = document.getElementById('canvas');
    const root = document.documentElement; // Корневой элемент <html> для CSS переменных

    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            // 1. Обновляем активный элемент в сайдбаре
            themeOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            // 2. Устанавливаем основной цвет для элементов интерфейса (кнопки, подсветка)
            const color = option.dataset.color;
            root.style.setProperty('--primary-color', color);

            // 3. Устанавливаем класс темы на холст для применения стилей страницы
            const theme = option.dataset.theme;
            canvas.classList.remove('theme-blue', 'theme-green', 'theme-red');
            canvas.classList.add(theme);
        });
    });
}