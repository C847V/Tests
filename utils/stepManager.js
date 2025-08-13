// /utils/stepManager.js (Финальная, управляемая версия)

/**
 * Инициализирует логику навигации и возвращает объект для управления шагами.
 * @returns {{goToStep: function}} - Объект с методом для перехода к нужному шагу.
 */
export function initStepManager() {
    const panels = document.querySelectorAll('.sidebar-panel');
    const progressBar = document.querySelector('.progress-bar');
    const progressBarSteps = document.querySelectorAll('.progress-step');
    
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
        if (stepNumber < 1 || stepNumber > 4) return;
        currentStep = stepNumber;
        panels.forEach(panel => panel.classList.remove('active'));
        const targetPanel = document.getElementById(`step${stepNumber}-panel`);
        if (targetPanel) {
            targetPanel.classList.add('active');
        }
        updateProgressBar(currentStep);
    }

    // Обработчик для кликов по самому прогресс-бару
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

    // Возвращаем "пульт управления" для использования в editor.js
    return {
        goToStep
    };
}