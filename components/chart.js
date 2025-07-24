// /components/chart.js

/**
 * Creates or updates a chart block element based on selected options.
 * @param {string[]} options - An array of selected option names from the sidebar form.
 * @param {HTMLElement|null} existingBlock - Optional. The block to update.
 * @returns {HTMLElement} The created or updated block element.
 */
export function addChartBlock(options, existingBlock = null) {
    const block = existingBlock || document.createElement('div');
    if (!existingBlock) {
        block.className = 'content-block';
        block.dataset.type = 'chart';
        block.style.height = '300px';
        block.style.width = '400px';
    }

    block.innerHTML = ''; // Очищаем старое содержимое

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    const imageDiv = document.createElement('div');
    imageDiv.className = 'image-container';
    
    if (options.includes('FAB(グラフ)')) {
        imageDiv.style.backgroundImage = `url(https://i.imgur.com/2k9v3Sg.png)`;
    } else if (options.includes('MMSE(グラフ)')) {
        imageDiv.style.backgroundImage = `url(https://i.imgur.com/B4J4d2H.png)`;
    } else {
        imageDiv.style.backgroundImage = `url(https://via.placeholder.com/400x300/cccccc/969696.png?text=Generated+Chart)`;
    }
    
    contentWrapper.appendChild(imageDiv);
    block.appendChild(contentWrapper);
    
    return block;
}