// /utils/sidebarManager.js

import { getTextTemplates } from '../components/text.js';
import { getImageTemplates } from '../components/image.js';
import { addChartBlock } from '../components/chart.js';
import { addQualitativeInfoBlock } from '../components/qualitativeInfo.js';
import { addStudentInfoBlock } from '../components/studentInfo.js';
import { studentsDB } from '../database/students.js';

const mainMenuPanel = document.getElementById('main-menu-panel');
const propertiesPanel = document.getElementById('properties-panel');
const propertiesTitle = document.getElementById('properties-menu-title');
const propertiesContent = document.getElementById('properties-menu-content');
const backToMainMenuBtn = document.getElementById('back-to-main-menu-btn');
const step3Navigation = document.getElementById('step3-navigation');
const fullWidthBtn = document.getElementById('set-full-width');
const halfWidthBtn = document.getElementById('set-half-width');

function createStudentInfoPropertiesMenu(block, appState) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group checkbox-group">
            <label><input type="checkbox" id="select-all-student-info-prop"><span>すべて選択</span></label>
            <hr class="sidebar-divider">
            <label><input type="checkbox" class="student-info-option-prop" value="name" checked disabled><span>名前</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="affiliation"><span>所属</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="dob"><span>生年月日</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="age"><span>年齢</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="startDate"><span>学習開始日</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="careLevel"><span>介護度</span></label>
            <label><input type="checkbox" class="student-info-option-prop" value="diagnosis"><span>学習診断の情報</span></label>
        </div>
        <button class="sidebar-btn" id="update-student-info-btn">更新</button>
    `;

    const updateBtn = container.querySelector('#update-student-info-btn');
    updateBtn.addEventListener('click', () => {
        const selectedStudentIds = appState.selectedStudentIds;
        if (selectedStudentIds.length === 0) {
            alert('更新する学習者が選択されていません。ステップ1に戻って学習者を選択してください。');
            return;
        }

        const options = {};
        container.querySelectorAll('.student-info-option-prop:checked').forEach(el => {
            options[`show${el.value.charAt(0).toUpperCase() + el.value.slice(1)}`] = true;
        });
        
        const selectedStudents = studentsDB.filter(s => selectedStudentIds.includes(s.id));
        addStudentInfoBlock({ options, selectedStudents }, block);
    });

    container.querySelector('#select-all-student-info-prop').addEventListener('change', (e) => {
        container.querySelectorAll('.student-info-option-prop:not(:disabled)').forEach(checkbox => {
            checkbox.checked = e.target.checked;
        });
    });

    return container;
}

function createChartPropertiesMenu(block) {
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
            <input type="number" class="sidebar-input small" id="chart-number-input-prop" value="5">
            <span>回前まで抽出</span>
        </div>
        <div class="form-group checkbox-group">
            <label>
                <input type="checkbox" value="fab-table">
                FAB(表)
                <span class="tooltip-trigger">
                    <img src="assets/icons/tooltip.svg" alt="Info">
                    <span class="tooltip-text">FAB（前頭葉機能検査）は、思考の流暢性や柔軟性など、前頭葉の機能を評価するための神経心理学的検査です。</span>
                </span>
            </label>
            <label>
                <input type="checkbox" value="mmse-table">
                MMSE(表)
                <span class="tooltip-trigger">
                    <img src="assets/icons/tooltip.svg" alt="Info">
                    <span class="tooltip-text">MMSE（ミニメンタルステート検査）は、認知機能の障害を検出するために広く使用される30点満点の質問紙形式の検査です。</span>
                </span>
            </label>
            <label>
                <input type="checkbox" value="fab-graph" checked>
                FAB(グラフ)
                <span class="tooltip-trigger">
                    <img src="assets/icons/tooltip.svg" alt="Info">
                    <span class="tooltip-text">FAB（前頭葉機能検査）は、思考の流暢性や柔軟性など、前頭葉の機能を評価するための神経心理学的検査です。</span>
                </span>
            </label>
            <label>
                <input type="checkbox" value="mmse-graph" checked>
                MMSE(グラフ)
                <span class="tooltip-trigger">
                    <img src="assets/icons/tooltip.svg" alt="Info">
                    <span class="tooltip-text">MMSE（ミニメンタルステート検査）は、認知機能の障害を検出するために広く使用される30点満点の質問紙形式の検査です。</span>
                </span>
            </label>
        </div>
        <button class="sidebar-btn" id="update-chart-btn">更新</button>
    `;

    const updateBtn = container.querySelector('#update-chart-btn');
    updateBtn.addEventListener('click', () => {
        const selectedOptions = [];
        container.querySelectorAll('input[type="checkbox"]:checked').forEach(checkbox => {
            // Ищем текст, игнорируя дочерние элементы (тултип)
            const labelText = Array.from(checkbox.parentNode.childNodes)
                .find(node => node.nodeType === Node.TEXT_NODE)?.textContent.trim();
            if (labelText) {
                selectedOptions.push(labelText);
            }
        });
        addChartBlock(selectedOptions, block);
    });

    return container;
}

function createQualitativePropertiesMenu(block) {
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

function createImagePropertiesMenu(block) {
    const container = document.createElement('div');
    const contentWrapper = block.querySelector('.content-wrapper');
    let imageDiv = block.querySelector('.image-container');

    const replaceSection = document.createElement('div');
    replaceSection.className = 'form-group';
    replaceSection.innerHTML = `<h3>画像の差し替え</h3>`;
    
    const gridContainer = document.createElement('div');
    gridContainer.className = 'template-grid';

    const uploadBtn = document.createElement('div');
    uploadBtn.className = 'template-grid-item';
    uploadBtn.id = 'add-photo-btn';
    uploadBtn.innerHTML = `<img src="assets/icons/plus.svg" class="icon" alt="Add"><span class="add-photo-text">写真を追加</span>`;
    uploadBtn.addEventListener('click', () => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.onchange = e => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = event => {
                    if (!imageDiv) {
                        imageDiv = document.createElement('div');
                        imageDiv.className = 'image-container';
                        contentWrapper.appendChild(imageDiv);
                    }
                    imageDiv.style.backgroundImage = `url(${event.target.result})`;
                };
                reader.readAsDataURL(file);
            }
        };
        fileInput.click();
    });
    gridContainer.appendChild(uploadBtn);

    getImageTemplates().filter(t => t.dataType === 'image').forEach(template => {
        const item = document.createElement('div');
        item.className = 'template-grid-item';
        item.style.backgroundImage = `url(${template.preview.value})`;
        item.addEventListener('click', () => {
            if (!imageDiv) {
                imageDiv = document.createElement('div');
                imageDiv.className = 'image-container';
                contentWrapper.appendChild(imageDiv);
            }
            imageDiv.style.backgroundImage = `url(${template.data.value})`;
        });
        gridContainer.appendChild(item);
    });
    replaceSection.appendChild(gridContainer);
    container.appendChild(replaceSection);
    container.appendChild(document.createElement('hr'));

    const colorSection = document.createElement('div');
    colorSection.className = 'form-group';
    colorSection.innerHTML = `<h3>背景色</h3>`;
    
    const colorPalette = document.createElement('div');
    colorPalette.className = 'template-selector';
    
    const colors = {
        'none': 'transparent',
        'yellow': '#fdf7d8',
        'blue': '#e5f4f6',
        'pink': '#fdf2f7'
    };

    for (const colorName in colors) {
        const colorOption = document.createElement('div');
        colorOption.className = 'theme-option';
        colorOption.style.backgroundColor = colors[colorName];
        if (colorName === 'none') {
            colorOption.style.border = '1px dashed #ccc';
            colorOption.title = '背景色なし';
        } else {
            colorOption.title = colorName;
        }

        colorOption.addEventListener('click', () => {
            contentWrapper.style.backgroundColor = colors[colorName];
        });
        colorPalette.appendChild(colorOption);
    }
    
    colorSection.appendChild(colorPalette);
    container.appendChild(colorSection);
    container.appendChild(document.createElement('hr'));

    const borderSection = document.createElement('div');
    borderSection.className = 'form-group';
    borderSection.innerHTML = `<h3>フォトフレーム</h3>`;
    const borderSelect = document.createElement('select');
    borderSelect.className = 'sidebar-input';
    const borders = {
        'No Border': '', 'Solid Black': 'border-solid', 'Dashed Gray': 'border-dashed',
        'Groove': 'border-groove', 'Solid Blue': 'border-blue', 'Solid Red': 'border-red', 'Solid Green': 'border-green'
    };
    for (const name in borders) {
        const option = document.createElement('option');
        option.value = borders[name];
        option.textContent = name;
        borderSelect.appendChild(option);
    }
    borderSelect.addEventListener('change', (e) => {
        Object.values(borders).forEach(cls => { if (cls) block.classList.remove(cls); });
        if (e.target.value) block.classList.add(e.target.value);
    });
    borderSection.appendChild(borderSelect);
    container.appendChild(borderSection);
    container.appendChild(document.createElement('hr'));

    const descButton = document.createElement('button');
    descButton.className = 'sidebar-btn secondary';
    descButton.textContent = block.querySelector('.image-description') ? '説明を削除する' : '写真の説明する';
    descButton.addEventListener('click', () => {
        const existingDesc = block.querySelector('.image-description');
        if (existingDesc) {
            existingDesc.remove();
            descButton.textContent = '写真の説明する';
        } else {
            const description = document.createElement('div');
            description.className = 'image-description';
            description.contentEditable = true;
            description.textContent = '説明を入力してください...';
            block.appendChild(description);
            descButton.textContent = '説明を削除する';
        }
    });
    container.appendChild(descButton);
    
    return container;
}

function createTextPropertiesMenu(block) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <h3>テキストテンプレート</h3>
            <div id="text-templates-in-properties"></div>
        </div>
    `;
    const textTemplatesContainer = container.querySelector('#text-templates-in-properties');
    getTextTemplates().forEach(template => {
        const item = document.createElement('div');
        item.className = 'template-list-item';
        item.textContent = template.name;
        item.addEventListener('click', () => {
            const wrapper = block.querySelector('.content-wrapper');
            wrapper.innerHTML = '';

            if (template.name === '区切り線') {
                block.dataset.type = 'divider';
                wrapper.appendChild(document.createElement('hr'));
            } else {
                block.dataset.type = 'text';
                const newContent = document.createElement(template.data.tag);
                newContent.contentEditable = true;
                newContent.innerHTML = template.data.content;
                wrapper.appendChild(newContent);
            }
        });
        textTemplatesContainer.appendChild(item);
    });
    return container;
}

// --- Main View Update Function ---
export function initSidebarManager(appState) {
    
    function updateSidebarView() {
        const selectedBlock = appState.selectedBlock;

        if (!selectedBlock) {
            mainMenuPanel.style.display = 'block';
            propertiesPanel.style.display = 'none';
            step3Navigation.style.display = 'flex'; 
        } else {
            mainMenuPanel.style.display = 'none';
            propertiesPanel.style.display = 'block';
            step3Navigation.style.display = 'none'; 
            
            if (selectedBlock.classList.contains('full-width')) {
                fullWidthBtn.classList.add('active');
                halfWidthBtn.classList.remove('active');
            } else if (selectedBlock.classList.contains('half-width')) {
                halfWidthBtn.classList.add('active');
                fullWidthBtn.classList.remove('active');
            } else {
                fullWidthBtn.classList.remove('active');
                halfWidthBtn.classList.remove('active');
            }
            
            propertiesContent.innerHTML = '';
            const blockType = selectedBlock.dataset.type;

            if (blockType === 'image') {
                propertiesTitle.textContent = '画像の編集';
                propertiesContent.appendChild(createImagePropertiesMenu(selectedBlock));
            } else if (blockType === 'text' || blockType === 'divider') {
                propertiesTitle.textContent = 'テキストの編集';
                propertiesContent.appendChild(createTextPropertiesMenu(selectedBlock));
            } else if (blockType === 'chart') {
                propertiesTitle.textContent = 'グラフの編集';
                propertiesContent.appendChild(createChartPropertiesMenu(selectedBlock));
            } else if (blockType === 'qualitative-info') {
                propertiesTitle.textContent = '定性情報の編集';
                propertiesContent.appendChild(createQualitativePropertiesMenu(selectedBlock));
            } else if (blockType === 'student-info') {
                propertiesTitle.textContent = '学習者情報の編集';
                propertiesContent.appendChild(createStudentInfoPropertiesMenu(selectedBlock, appState));
            } else {
                propertiesTitle.textContent = 'プロパティ';
                propertiesContent.innerHTML = `<p>このブロックには編集可能なプロパティがありません。</p>`;
            }
        }
    }

    fullWidthBtn.addEventListener('click', () => {
        if (appState.selectedBlock) {
            const block = appState.selectedBlock;
            block.style.width = '';
            block.style.left = ''; 
            
            block.classList.remove('half-width');
            block.classList.add('full-width');
            fullWidthBtn.classList.add('active');
            halfWidthBtn.classList.remove('active');
        }
    });

    halfWidthBtn.addEventListener('click', () => {
        if (appState.selectedBlock) {
            const block = appState.selectedBlock;
            block.style.width = '';
            
            block.classList.remove('full-width');
            block.classList.add('half-width');
            halfWidthBtn.classList.add('active');
            fullWidthBtn.classList.remove('active');
        }
    });

    backToMainMenuBtn.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('deselectAllBlocks'));
    });

    return updateSidebarView;
}