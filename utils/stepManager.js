// /utils/stepManager.js

/**
 * Инициализирует всю логику навигации между шагами и управляет прогресс-баром.
 */
export function initStepManager() {
    // Получаем ссылки на все элементы управления
    const panels = document.querySelectorAll('.sidebar-panel');
    const progressBar = document.querySelector('.progress-bar');
    const progressBarSteps = document.querySelectorAll('.progress-step');
    
    // Навигационные кнопки
    const nextToStep2Btn = document.getElementById('next-to-step2-btn');
    const backToStep1Btn = document.getElementById('back-to-step1-btn');
    const nextToStep3Btn = document.getElementById('next-to-step3-btn');
    const backToStep2Btn = document.getElementById('back-to-step2-btn');
    const nextToStep4Btn = document.getElementById('next-to-step4-btn');
    const backToStep3Btn = document.getElementById('back-to-step3-btn');

    let currentStep = 1;

    /**
     * Обновляет UI прогресс-бара в соответствии с текущим шагом.
     * @param {number} step - Номер текущего шага (1-4).
     */
    function updateProgressBar(step) {
        progressBarSteps.forEach((progressStep, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < step;
            const isActive = stepNumber === step;

            progressStep.classList.toggle('active', isActive);
            progressStep.classList.toggle('completed', isCompleted);
        });
    }

    /**
     * Центральная функция для перехода к определенному шагу.
     * @param {number} stepNumber - Номер шага, на который нужно перейти.
     */
    function goToStep(stepNumber) {
        // Ограничиваем переход в пределах 1-4
        if (stepNumber < 1 || stepNumber > 4) return;

        currentStep = stepNumber;

        // Скрываем все панели
        panels.forEach(panel => panel.classList.remove('active'));

        // Показываем нужную панель
        // Имена панелей теперь step1-panel, step2-panel и т.д.
        const targetPanel = document.getElementById(`step${stepNumber}-panel`);
        if (targetPanel) {
            targetPanel.classList.add('active');
        } else {
            console.error(`Panel for step ${stepNumber} not found!`);
        }

        // Обновляем прогресс-бар
        updateProgressBar(currentStep);
    }

    // Настраиваем обработчики для кнопок "Вперед" и "Назад"
    nextToStep2Btn.addEventListener('click', () => goToStep(2));
    backToStep1Btn.addEventListener('click', () => goToStep(1));
    nextToStep3Btn.addEventListener('click', () => goToStep(3));
    backToStep2Btn.addEventListener('click', () => goToStep(2));
    nextToStep4Btn.addEventListener('click', () => goToStep(4));
    backToStep3Btn.addEventListener('click', () => goToStep(3));

    // Настраиваем обработчик для кликов по самому прогресс-бару
    progressBar.addEventListener('click', (e) => {
        const targetStepElement = e.target.closest('.progress-step');
        if (!targetStepElement) return;

        // Разрешаем переход только на завершенные шаги
        if (targetStepElement.classList.contains('completed')) {
            const stepToGo = parseInt(targetStepElement.dataset.step, 10);
            goToStep(stepToGo);
        }
    });

    // Устанавливаем начальное состояние при загрузке
    goToStep(1);
}