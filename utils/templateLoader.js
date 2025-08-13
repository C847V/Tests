// /utils/templateLoader.js

const templateCache = new Map();

/**
 * Универсальная функция для асинхронной загрузки и кэширования любого JSON-файла.
 * @param {string} path - Путь к JSON-файлу (например, 'templates/elements/image-templates.json').
 * @returns {Promise<any>} - Данные из JSON-файла.
 */
export async function loadJsonTemplates(path) {
    if (templateCache.has(path)) {
        return templateCache.get(path);
    }

    try {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`Не удалось загрузить файл шаблонов: ${path}`);
        }
        const data = await response.json();
        templateCache.set(path, data);
        return data;
    } catch (error) {
        console.error(error);
        return []; // Возвращаем пустой массив в случае ошибки
    }
}