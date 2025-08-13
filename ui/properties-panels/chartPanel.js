// /ui/properties-panels/chartPanel.js
import { initTooltips } from '../../utils/tooltip.js';
import { state } from '../../logic/stateManager.js';

export function createChartPanel(block, blockId) {
    const container = document.createElement('div');
    container.innerHTML = `
        <!-- --- НАЧАЛО ИЗМЕНЕНИЙ: Добавляем поле для месяца --- -->
        <div class="form-group">
            <label class="form-label">対象月</label>
            <input type="month" class="sidebar-input" id="chart-month-input-prop">
        </div>
        <hr class="sidebar-divider">
        <!-- --- КОНЕЦ ИЗМЕНЕНИЙ --- -->

        <div class="form-group checkbox-group">
            <label><input type="checkbox" value="readingWriting"><span>学習教材【読み書き】</span></label>
            <label><input type="checkbox" value="calculation"><span>学習教材【計算】</span></label>
            <label><input type="checkbox" value="sessions"><span>学習回数</span></label>
        </div>
        <div class="form-group number-group">
            <label class="form-label">グラフ数</label>
            <input type="number" class="sidebar-input small" id="chart-number-input-prop" min="1" max="3" step="1" value="2">
        </div>
        <div class="form-group checkbox-group" id="fab-mmse-group-prop">
            <label><input type="checkbox" value="fab-table"><span>FAB(表)</span></label>
            <label><input type="checkbox" value="mmse-table"><span>MMSE(表)</span></label>
            <label><input type="checkbox" value="fab-graph"><span>FAB(グラフ)</span></label>
            <label><input type="checkbox" value="mmse-graph"><span>MMSE(グラフ)</span></label>
        </div>
        <button class="sidebar-btn" id="update-chart-btn">更新</button>
    `;

    const pageBlocks = state.getBlocksForCurrentStudent();
    const blockData = pageBlocks.find(b => b.id === blockId);
    const currentOptions = Array.isArray(blockData?.data?.options) ? blockData.data.options : [];

    // --- НАЧАЛО ИЗМЕНЕНИЙ: Устанавливаем значение для поля месяца ---
    const monthInput = container.querySelector('#chart-month-input-prop');
    monthInput.value = blockData?.data?.month || new Date().toISOString().slice(0, 7);
    // --- КОНЕЦ ИЗМЕНЕНИЙ ---

    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        if (currentOptions.includes(cb.value)) cb.checked = true;
    });

    const limitInput = container.querySelector('#chart-number-input-prop');
    const mmFabCheckboxes = Array.from(container.querySelectorAll('#fab-mmse-group-prop input[type="checkbox"]'));
    const isTable = (val) => val === 'fab-table' || val === 'mmse-table';

    const currentLimit = parseInt(blockData?.data?.limit, 10);
    if (!Number.isNaN(currentLimit)) {
        limitInput.value = String(Math.min(3, Math.max(1, currentLimit)));
    }

    const applyRules = () => {
        const maxSel = Math.min(3, Math.max(1, parseInt(limitInput.value, 10) || 2));
        mmFabCheckboxes.forEach(cb => { cb.disabled = false; });
        if (maxSel === 1) {
            mmFabCheckboxes.forEach(cb => {
                const allowed = isTable(cb.value);
                if (!allowed) {
                    cb.disabled = true;
                    cb.checked = false;
                }
            });
        }
        const checkedList = mmFabCheckboxes.filter(cb => cb.checked);
        if (checkedList.length > maxSel) {
            checkedList.slice(maxSel).forEach(cb => cb.checked = false);
        }
        const nowChecked = mmFabCheckboxes.filter(cb => cb.checked).length;
        if (nowChecked >= maxSel) {
            mmFabCheckboxes.forEach(cb => { if (!cb.checked) cb.disabled = true; });
        }
    };

    container.addEventListener('change', (e) => {
        if (e.target && (e.target.matches('#fab-mmse-group-prop input[type="checkbox"]') || e.target.id === 'chart-number-input-prop')) {
            applyRules();
        }
    });

    applyRules();

    const updateBtn = container.querySelector('#update-chart-btn');
    updateBtn.addEventListener('click', () => {
        const selectedOptions = Array.from(container.querySelectorAll('input:checked')).map(cb => cb.value);
        
        // --- НАЧАЛО ИЗМЕНЕНИЙ: Добавляем месяц в сохраняемые данные ---
        document.dispatchEvent(new CustomEvent('updateBlockData', {
            detail: {
                blockId: blockId,
                newData: { 
                    options: selectedOptions, 
                    limit: parseInt(limitInput.value, 10) || 2,
                    month: monthInput.value // Сохраняем значение месяца
                }
            }
        }));
        // --- КОНЕЦ ИЗМЕНЕНИЙ ---
    });

    initTooltips(container);
    return container;
}