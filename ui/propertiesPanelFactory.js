// /ui/propertiesPanelFactory.js

// Убедимся, что все пути начинаются с './' и ведут в дочернюю папку
import { createImagePanel } from './properties-panels/imagePanel.js';
import { createTextPanel } from './properties-panels/textPanel.js';
import { createChartPanel } from './properties-panels/chartPanel.js';
import { createStudentInfoPanel } from './properties-panels/studentInfoPanel.js';
import { createQualitativeInfoPanel } from './properties-panels/qualitativeInfoPanel.js'; // Эта строка вызывает ошибку

const panelCreationMap = {
    'image': { create: createImagePanel, title: '画像の編集' },
    'text': { create: createTextPanel, title: 'テキストの編集' },
    'divider': { create: createTextPanel, title: 'テキストの編集' },
    'chart': { create: createChartPanel, title: 'グラフの編集' },
    'qualitative-info': { create: createQualitativeInfoPanel, title: '定性情報の編集' },
    'student-info': { create: createStudentInfoPanel, title: '学習者情報の編集' }
};

/**
 * Возвращает заголовок и HTML-элемент панели свойств для данного блока.
 * @param {HTMLElement} block - Выбранный блок.
 * @param {object} appState - Глобальное состояние приложения.
 * @returns {{title: string, panel: HTMLElement}} - Объект с заголовком и элементом панели.
 */
export function getPanelForBlock(block, appState) {
    const blockType = block.dataset.type;
    const panelInfo = panelCreationMap[blockType];

    if (panelInfo) {
        return {
            title: panelInfo.title,
            panel: panelInfo.create(block, appState)
        };
    }

    const defaultPanel = document.createElement('div');
    defaultPanel.innerHTML = `<p>このブロックには編集可能なプロパティがありません。</p>`;
    return {
        title: 'プロパティ',
        panel: defaultPanel
    };
}