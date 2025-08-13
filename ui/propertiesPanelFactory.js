// /ui/propertiesPanelFactory.js

import { createImagePanel } from './properties-panels/imagePanel.js';
import { createTextPanel } from './properties-panels/textPanel.js';
import { createChartPanel } from './properties-panels/chartPanel.js';
import { createStudentInfoPanel } from './properties-panels/studentInfoPanel.js';
import { createQualitativeInfoPanel } from './properties-panels/qualitativeInfoPanel.js';

const panelCreationMap = {
    'image': { create: createImagePanel, title: '画像の編集' },
    'text': { create: createTextPanel, title: 'テキストの編集' },
    'divider': { create: createTextPanel, title: 'テキストの編集' },
    'chart': { create: createChartPanel, title: 'グラフの編集' },
    'qualitative-info': { create: createQualitativeInfoPanel, title: '定性情報の編集' },
    'student-info': { create: createStudentInfoPanel, title: '学習者情報の編集' }
};

export function getPanelForBlock(block, blockId) {
    const blockType = block.dataset.type;
    const panelInfo = panelCreationMap[blockType];

    if (panelInfo) {
        return {
            title: panelInfo.title,
            panel: panelInfo.create(block, blockId)
        };
    }

    const defaultPanel = document.createElement('div');
    defaultPanel.innerHTML = `<p>このブロックには編集可能なプロパティがありません。</p>`;
    return { title: 'プロパティ', panel: defaultPanel };
}