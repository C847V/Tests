// /utils/stepManager.js

/**
 * Инициализирует всю логику навигации между шагами в сайдбаре.
 */
export function initStepManager() {
    // Получаем ссылки на все панели
    const step1Panel = document.getElementById('step1-panel');
    const step2TemplatePanel = document.getElementById('step2-template-panel');
    const step3ContentPanel = document.getElementById('step3-content-panel');
    const step4ExportPanel = document.getElementById('step4-export-panel');

    // Получаем ссылки на все навигационные кнопки
    const nextToStep2Btn = document.getElementById('next-to-step2-btn');
    const backToStep1Btn = document.getElementById('back-to-step1-btn');
    const nextToStep3Btn = document.getElementById('next-to-step3-btn');
    const backToStep2Btn = document.getElementById('back-to-step2-btn');
    const nextToStep4Btn = document.getElementById('next-to-step4-btn');
    const backToStep3Btn = document.getElementById('back-to-step3-btn');

    // Настраиваем обработчики событий
    nextToStep2Btn.addEventListener('click', () => {
        step1Panel.classList.remove('active');
        step2TemplatePanel.classList.add('active');
    });

    backToStep1Btn.addEventListener('click', () => {
        step2TemplatePanel.classList.remove('active');
        step1Panel.classList.add('active');
    });

    nextToStep3Btn.addEventListener('click', () => {
        step2TemplatePanel.classList.remove('active');
        step3ContentPanel.classList.add('active');
    });

    backToStep2Btn.addEventListener('click', () => {
        step3ContentPanel.classList.remove('active');
        step2TemplatePanel.classList.add('active');
    });

    nextToStep4Btn.addEventListener('click', () => {
        step3ContentPanel.classList.remove('active');
        step4ExportPanel.classList.add('active');
    });

    backToStep3Btn.addEventListener('click', () => {
        step4ExportPanel.classList.remove('active');
        step3ContentPanel.classList.add('active');
    });
}