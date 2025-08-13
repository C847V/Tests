// /ui/properties-panels/textPanel.js

import { getTextTemplates, getTextStyles } from '../../components/text.js';
import { initTextPreviewTooltips } from '../../utils/tooltip.js';

export function createTextPanel(block, blockId) {
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="form-group">
            <h3>テキストテンプレート</h3>
            <div id="text-templates-in-properties"></div>
        </div>
        <hr/>
        <div class="form-group">
            <h3>フォント</h3>
            <div id="text-fonts-selector" class="template-selector" role="listbox" aria-label="Font family"></div>
        </div>
        <div class="form-group">
            <h3>サイズ</h3>
            <div id="text-sizes-selector" class="template-selector" role="listbox" aria-label="Font size"></div>
        </div>
    `;
    const textTemplatesContainer = container.querySelector('#text-templates-in-properties');
    const fontsContainer = container.querySelector('#text-fonts-selector');
    const sizesContainer = container.querySelector('#text-sizes-selector');
    
    // Используем async IIFE (Immediately Invoked Function Expression) для загрузки данных
    (async () => {
        const templates = await getTextTemplates();
        templates.forEach((template, index) => {
            const item = document.createElement('div');
            item.className = 'template-list-item';
            item.textContent = template.name;
            item.dataset.templateIndex = index; 
            item.addEventListener('click', () => {
                const wrapper = block.querySelector('.content-wrapper');
                // Replace only the inner content element, keep block shell
                const existing = wrapper.firstElementChild;

                if (template.name === '区切り線') {
                    block.dataset.type = 'divider';
                    wrapper.innerHTML = '';
                    wrapper.appendChild(document.createElement('hr'));
                    document.dispatchEvent(new CustomEvent('updateBlockData', {
                        detail: { blockId: block.dataset.id || blockId, newData: { type: 'divider', content: '', style: {} } }
                    }));
                } else {
                    block.dataset.type = 'text';
                    const newContent = document.createElement(template.data.tag);
                    newContent.contentEditable = true;
                    newContent.innerHTML = template.data.content;
                    // Carry over previous styles if present
                    if (existing && existing.getAttribute('style')) newContent.setAttribute('style', existing.getAttribute('style'));
                    wrapper.innerHTML = '';
                    wrapper.appendChild(newContent);
                    // Persist both content and preserved style
                    const styleObj = inlineStyleToObject(newContent.getAttribute('style'));
                    document.dispatchEvent(new CustomEvent('updateBlockData', {
                        detail: { blockId: block.dataset.id || blockId, newData: { type: 'text', content: newContent.innerHTML, style: styleObj } }
                    }));
                }
            });
            textTemplatesContainer.appendChild(item);
        });

        initTextPreviewTooltips(textTemplatesContainer, templates);
    })();

    // Load styles and build selectors
    (async () => {
        const styles = await getTextStyles();
        // Fonts
        if (styles && Array.isArray(styles.fonts)) {
            styles.fonts.forEach(font => {
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'chip-option';
                option.title = font.name;
                option.style.cssText = `font-family: ${font.fontFamily};`;
                option.textContent = font.name;
                option.addEventListener('click', () => applyTextStyle(block, blockId, { fontFamily: font.fontFamily, letterSpacing: font.letterSpacing }));
                fontsContainer.appendChild(option);
            });
        }
        // Sizes
        if (styles && Array.isArray(styles.sizes)) {
            styles.sizes.forEach(size => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'chip-option';
                btn.title = size.name;
                btn.textContent = size.name;
                btn.addEventListener('click', () => applyTextStyle(block, blockId, { fontSize: size.fontSize, lineHeight: size.lineHeight, fontWeight: size.fontWeight }));
                sizesContainer.appendChild(btn);
            });
        }
    })();

    return container;
}

function applyTextStyle(block, blockId, styleObj) {
    const el = block.querySelector('.content-wrapper > *');
    if (!el) return;
    Object.entries(styleObj).forEach(([k, v]) => { if (v != null) el.style[k] = v; });
    // Persist style in state so rerenders keep it, merging with existing inline styles
    const newStyle = { ...inlineStyleToObject(el.getAttribute('style')), ...styleObj };
    document.dispatchEvent(new CustomEvent('updateBlockData', {
        detail: { blockId: block.dataset.id || blockId, newData: { style: newStyle } }
    }));
}

function inlineStyleToObject(styleStr) {
    if (!styleStr) return {};
    return styleStr.split(';').reduce((acc, decl) => {
        const [prop, val] = decl.split(':');
        if (prop && val) acc[prop.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = val.trim();
        return acc;
    }, {});
}