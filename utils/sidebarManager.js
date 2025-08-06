// /utils/sidebarManager.js

import { getPanelForBlock } from '../ui/propertiesPanelFactory.js';

const mainMenuPanel = document.getElementById('main-menu-panel');
const propertiesPanel = document.getElementById('properties-panel');
const propertiesTitle = document.getElementById('properties-menu-title');
const propertiesContent = document.getElementById('properties-menu-content');
const backToMainMenuBtn = document.getElementById('back-to-main-menu-btn');
const step3Navigation = document.getElementById('step3-navigation');
const fullWidthBtn = document.getElementById('set-full-width');
const halfWidthBtn = document.getElementById('set-half-width');

// --- Main View Update Function ---
export function initSidebarManager(appState) {
    
    document.addEventListener('updateSidebarView', () => {
        const selectedBlock = appState.selectedBlock;

        if (!selectedBlock) {
            mainMenuPanel.style.display = 'block';
            propertiesPanel.style.display = 'none';
            step3Navigation.style.display = 'flex'; 
        } else {
            mainMenuPanel.style.display = 'none';
            propertiesPanel.style.display = 'block';
            step3Navigation.style.display = 'none'; 
            
            // Управление активностью кнопок ширины
            fullWidthBtn.classList.toggle('active', selectedBlock.classList.contains('full-width'));
            halfWidthBtn.classList.toggle('active', selectedBlock.classList.contains('half-width'));
            
            // Очищаем предыдущее содержимое
            propertiesContent.innerHTML = '';

            // Используем фабрику для получения нужной панели
            const { title, panel } = getPanelForBlock(selectedBlock, appState);
            
            propertiesTitle.textContent = title;
            propertiesContent.appendChild(panel);
        }
    });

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
}