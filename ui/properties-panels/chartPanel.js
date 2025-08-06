// /ui/properties-panels/chartPanel.js

import { addChartBlock } from '../../components/chart.js';
import { initTooltips } from '../../utils/tooltip.js';

export function createChartPanel(block) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <label class="form-label">抽出項目</label>
            <input type="month" class="sidebar-input" id="chart-month-input-prop">
        </div>
        <div class="form-group checkbox-group">
            <label><input type="checkbox" value="reading"><span>学習教材【読み書き】</span></label>
            <label><input type="checkbox" value="calculation"><span>学習教材【計算】</span></label>
            <label><input type="checkbox" value="sessions"><span>学習回数</span></label>
        </div>
        <div class="form-group number-group">
            <input type="number" class="sidebar-input small" id="chart-number-input-prop" min="1" max="4" step="1" value="2">
            <span>回前まで抽出</span>
        </div>
        <div class="form-group checkbox-group" id="fab-mmse-group-prop">
            <label>
                <input type="checkbox" value="fab-table">
                <span>FAB(表)</span>
                <span class="tooltip-trigger"><img src="assets/icons/tooltip.svg" alt="Info"><span class="tooltip-text">FAB...</span></span>
            </label>
            <label>
                <input type="checkbox" value="mmse-table">
                <span>MMSE(表)</span>
                <span class="tooltip-trigger"><img src="assets/icons/tooltip.svg" alt="Info"><span class="tooltip-text">MMSE...</span></span>
            </label>
            <label>
                <input type="checkbox" value="fab-graph">
                <span>FAB(グラフ)</span>
                <span class="tooltip-trigger"><img src="assets/icons/tooltip.svg" alt="Info"><span class="tooltip-text">FAB...</span></span>
            </label>
            <label>
                <input type="checkbox" value="mmse-graph">
                <span>MMSE(グラフ)</span>
                <span class="tooltip-trigger"><img src="assets/icons/tooltip.svg" alt="Info"><span class="tooltip-text">MMSE...</span></span>
            </label>
        </div>
        <button class="sidebar-btn" id="update-chart-btn">更新</button>
    `;

    const updateBtn = container.querySelector('#update-chart-btn');
    updateBtn.addEventListener('click', () => {
        const selectedOptions = [];
        container.querySelectorAll('.checkbox-group input[type="checkbox"]:checked').forEach(checkbox => {
            selectedOptions.push(checkbox.nextElementSibling.textContent.trim());
        });
        addChartBlock(selectedOptions, block);
    });

    // --- НАЧАЛО ИЗМЕНЕНИЙ: Финальная, самая интуитивная логика ---
    const numberInput = container.querySelector('#chart-number-input-prop');
    const fabMmseGroup = container.querySelector('#fab-mmse-group-prop');
    const fabMmseCheckboxes = fabMmseGroup.querySelectorAll('input[type="checkbox"]');

    function updateChartControls() {
        const maxAllowed = parseInt(numberInput.value, 10);
        const isSingleSession = (maxAllowed === 1);
        
        let checkedCount = 0;
        fabMmseCheckboxes.forEach(cb => {
            if (cb.checked) checkedCount++;
        });
        
        const limitReached = checkedCount >= maxAllowed;

        fabMmseCheckboxes.forEach(cb => {
            const isGraph = cb.value.includes('graph');
            // Чекбокс отключается, если:
            // 1. Это график и выбрана "1回"
            // ИЛИ
            // 2. Лимит достигнут, и этот чекбокс НЕ выбран
            cb.disabled = (isGraph && isSingleSession) || (limitReached && !cb.checked);
        });
    }
    
    function handleNumberInputChange() {
        // Сбрасываем все галочки в группе
        fabMmseCheckboxes.forEach(cb => {
            cb.checked = false;
        });
        // Пересчитываем состояние
        updateChartControls();
    }

    // Привязываем правильные обработчики
    numberInput.addEventListener('input', handleNumberInputChange);
    fabMmseCheckboxes.forEach(cb => {
        cb.addEventListener('change', updateChartControls);
    });

    // Устанавливаем начальное состояние
    updateChartControls();
    // --- КОНЕЦ ИЗМЕНЕНИЙ ---

    initTooltips(container);
    return container;
}