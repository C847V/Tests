// /utils/sidebarManager.js (Отрефакторенная версия)

import { state } from '../logic/stateManager.js';
import { getPanelForBlock } from '../ui/propertiesPanelFactory.js';

export function initSidebarManager() {
    const mainMenuPanel = document.getElementById('main-menu-panel');
    const propertiesPanel = document.getElementById('properties-panel');
    const propertiesTitle = document.getElementById('properties-menu-title');
    const propertiesContent = document.getElementById('properties-menu-content');
    const backToMainMenuBtn = document.getElementById('back-to-main-menu-btn');
    const step3Navigation = document.getElementById('step3-navigation');
    const fullWidthBtn = document.getElementById('set-full-width');
    const halfWidthBtn = document.getElementById('set-half-width');

    function updateSidebarView() {
        const { selectedBlockId } = state.getState();
        const pageBlocks = state.getBlocksForCurrentStudent();
        const blockData = selectedBlockId ? pageBlocks.find(b => b.id === selectedBlockId) : null;

        if (!blockData) {
            mainMenuPanel.style.display = 'block';
            propertiesPanel.style.display = 'none';
            step3Navigation.style.display = 'flex'; 
        } else {
            const selectedBlockElement = document.getElementById(selectedBlockId);
            mainMenuPanel.style.display = 'none';
            propertiesPanel.style.display = 'block';
            step3Navigation.style.display = 'none'; 
            
            fullWidthBtn.classList.toggle('active', blockData.widthClass === 'full-width');
            halfWidthBtn.classList.toggle('active', blockData.widthClass === 'half-width');
            
            propertiesContent.innerHTML = '';
            const { title, panel } = getPanelForBlock(selectedBlockElement, selectedBlockId);
            propertiesTitle.textContent = title;
            propertiesContent.appendChild(panel);
        }
    }

    state.subscribe(updateSidebarView);

    fullWidthBtn.addEventListener('click', () => {
        const { selectedBlockId } = state.getState();
        if (selectedBlockId) {
            state.updateBlock(selectedBlockId, { widthClass: 'full-width' });
        }
    });

    halfWidthBtn.addEventListener('click', () => {
        const { selectedBlockId } = state.getState();
        if (selectedBlockId) {
            state.updateBlock(selectedBlockId, { widthClass: 'half-width' });
        }
    });

    backToMainMenuBtn.addEventListener('click', () => {
        state.setSelectedBlockId(null);
    });
}