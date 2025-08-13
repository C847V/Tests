// /components/BaseBlock.js
import { makeInteractive } from '../utils/interactions.js';
import { state } from '../logic/stateManager.js';

export class BaseBlock {
    constructor(blockData) {
        this.id = blockData.id;
        this.type = blockData.type;
        this.position = blockData.position;
        this.size = blockData.size;
        this.data = blockData.data;
        this.widthClass = blockData.widthClass;
        this.element = null;
    }

    _createWrapper() {
        const blockElement = document.createElement('div');
        blockElement.id = this.id;
        blockElement.className = 'content-block';
        blockElement.dataset.type = this.type;
        blockElement.style.top = this.position.top;
        blockElement.style.height = this.size.height;

        // --- НАЧАЛО ИЗМЕНЕНИЙ: Улучшенная логика позиционирования ---
        if (this.widthClass) {
            blockElement.classList.add(this.widthClass);
            blockElement.style.width = ''; // Ширина будет управляться CSS классом

            if (this.widthClass === 'full-width') {
                // Для полной ширины сбрасываем 'left', чтобы CSS мог его отцентрировать
                blockElement.style.left = ''; 
            } else {
                // Для других классов (например, 'half-width') сохраняем позицию
                blockElement.style.left = this.position.left;
            }
        } else {
            // Если класса нет, используем явные значения
            blockElement.style.width = this.size.width;
            blockElement.style.left = this.position.left;
        }
        // --- КОНЕЦ ИЗМЕНЕНИЙ ---

        return blockElement;
    }

    renderContent(dataForBlock) {
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        contentWrapper.innerHTML = `<p>Render not implemented for ${this.type}</p>`;
        return contentWrapper;
    }

    render(dataForBlock, container) {
        this.element = this._createWrapper();
        const content = this.renderContent(dataForBlock);
        this.element.appendChild(content);

        makeInteractive(
            this.element, 
            container,
            (selectedBlock) => state.setSelectedBlockId(selectedBlock.id),
            () => state.setSelectedBlockId(null)
        );

        return this.element;
    }
}