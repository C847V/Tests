// /logic/templateSanitizer.js

/**
 * "Очищает" массив блоков от персональных данных, готовя их к сохранению в качестве шаблона.
 * @param {Array<object>} blocks - Исходный массив блоков.
 * @returns {Array<object>} - Новый массив "очищенных" блоков-болванок.
 */
export function sanitizeBlocksForTemplate(blocks) {
    // Создаем глубокую копию, чтобы не изменять текущее состояние
    const sanitized = JSON.parse(JSON.stringify(blocks));

    return sanitized
        // 1. Полностью удаляем блоки, которые на 100% зависят от студента
        .filter(block => block.type !== 'student-info')
        
        // 2. Проходим по оставшимся блокам и очищаем их
        .map(block => {
            // Для блока "Качественная информация" сохраняем структуру, но стираем контент
            if (block.type === 'qualitative-info') {
                block.data.target = '';
                block.data.review = '';
                block.data.freeText = '';
            }

            // Блоки 'chart' (графики и оценки) уже являются "болванками".
            // Они хранят только конфигурацию (какие графики показывать),
            // а данные подставляются при рендеринге. Их трогать не нужно.

            // Блоки 'text' и 'image' (общий текст и картинки) являются частью шаблона и не изменяются.

            return block;
        });
}