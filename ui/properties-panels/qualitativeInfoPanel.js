// /ui/properties-panels/qualitativeInfoPanel.js

import { addQualitativeInfoBlock } from '../../components/qualitativeInfo.js';

export function createQualitativeInfoPanel(block) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <input type="month" class="sidebar-input" id="qualitative-month-input-prop">
        </div>
        <div class="form-group">
            <p class="form-sub-label">抽出項目</p>
            <div class="checkbox-group">
                <label><input type="checkbox" id="select-all-qualitative-prop"><span>すべて選択</span></label>
                <hr class="sidebar-divider">
                <label><input type="checkbox" class="qualitative-option-prop" value="target"><span>目標</span></label>
                <label><input type="checkbox" class="qualitative-option-prop" value="review"><span>振返り</span></label>
                <label><input type="checkbox" class="qualitative-option-prop" value="freeText"><span>自由記入欄</span></label>
            </div>
        </div>
        <button class="sidebar-btn" id="update-qualitative-btn">更新</button>
    `;

    const updateBtn = container.querySelector('#update-qualitative-btn');
    updateBtn.addEventListener('click', () => {
        const options = {
            month: container.querySelector('#qualitative-month-input-prop').value
        };
        container.querySelectorAll('.qualitative-option-prop:checked').forEach(el => {
            options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
        });
        addQualitativeInfoBlock(options, block);
    });

    container.querySelector('#select-all-qualitative-prop').addEventListener('change', (e) => {
        container.querySelectorAll('.qualitative-option-prop').forEach(checkbox => {
            checkbox.checked = e.target.checked;
        });
    });

    return container;
}