// /ui/properties-panels/studentInfoPanel.js
import { state } from '../../logic/stateManager.js';

export function createStudentInfoPanel(block, blockId) {
    const container = document.createElement('div');
    
    container.innerHTML = `
        <div class="form-group checkbox-group">
            <label><input type="checkbox" value="name" checked disabled><span>名前</span></label>
            
            <p class="form-sub-label">学習診断の情報</p>

            <div class="radio-group-nested">
                <label><input type="radio" name="diagnosis-date-type-prop" value="startDate" checked><span>学習開始日</span></label>
                <label><input type="radio" name="diagnosis-date-type-prop" value="testDate"><span>学習開始時の検査日</span></label>
            </div>
        </div>
        <button class="sidebar-btn" id="update-student-info-btn">更新</button>
    `;

    const pageBlocks = state.getBlocksForCurrentStudent();
    const blockData = pageBlocks.find(b => b.id === blockId);
    const opts = blockData?.data?.options || {};

    // --- НАЧАЛО ИЗМЕНЕНИЙ: Безопасная установка состояния радио-кнопок ---
    // Эта проверка предотвращает ошибку, если блок был создан со старой структурой данных
    if (opts.showTestDate) {
        const testDateRadio = container.querySelector('input[value="testDate"]');
        if (testDateRadio) testDateRadio.checked = true;
    } else {
        const startDateRadio = container.querySelector('input[value="startDate"]');
        if (startDateRadio) startDateRadio.checked = true;
    }
    // --- КОНЕЦ ИЗМЕНЕНИЙ ---

    const updateBtn = container.querySelector('#update-student-info-btn');
    updateBtn.addEventListener('click', () => {
        const options = { showName: true };
        
        const dateType = container.querySelector('input[name="diagnosis-date-type-prop"]:checked')?.value;
        
        if (dateType) {
            options.showDiagnosis = true;
            if (dateType === 'startDate') options.showStartDate = true;
            if (dateType === 'testDate') options.showTestDate = true;
        }

        document.dispatchEvent(new CustomEvent('updateBlockData', {
            detail: {
                blockId: blockId,
                newData: { options }
            }
        }));
    });

    return container;
}