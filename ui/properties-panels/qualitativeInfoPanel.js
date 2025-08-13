// /ui/properties-panels/qualitativeInfoPanel.js

import { state } from '../../logic/stateManager.js';

export function createQualitativeInfoPanel(block, blockId) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <input type="month" class="sidebar-input" id="qualitative-month-input-prop">
        </div>
        <div class="form-group checkbox-group">
            <label><input type="checkbox" class="qualitative-option-prop" value="target"><span>目標</span></label>
            <label><input type="checkbox" class="qualitative-option-prop" value="review"><span>振返り</span></label>
            <label><input type="checkbox" class="qualitative-option-prop" value="freeText"><span>自由記入欄</span></label>
        </div>
        <button class="sidebar-btn" id="update-qualitative-btn">更新</button>
    `;

    const pageBlocks = state.getBlocksForCurrentStudent();
    const blockData = pageBlocks.find(b => b.id === blockId);
    const monthInput = container.querySelector('#qualitative-month-input-prop');
    monthInput.value = blockData?.data?.month || new Date().toISOString().slice(0, 7);

    const options = blockData?.data?.options || {};
    if (options.showTarget) container.querySelector('input[value="target"]').checked = true;
    if (options.showReview) container.querySelector('input[value="review"]').checked = true;
    if (options.showFreeText) container.querySelector('input[value="freeText"]').checked = true;

    const updateBtn = container.querySelector('#update-qualitative-btn');
    updateBtn.addEventListener('click', () => {
        const newOptions = {};
        container.querySelectorAll('.qualitative-option-prop:checked').forEach(el => {
            newOptions[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
        });
        document.dispatchEvent(new CustomEvent('updateBlockData', {
            detail: {
                blockId: blockId,
                newData: { options: newOptions, month: monthInput.value }
            }
        }));
    });

    return container;
}