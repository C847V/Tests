// /components/chart.js

/**
 * Creates and returns a chart block element based on selected options.
 * @param {string[]} options - An array of selected option names from the sidebar form.
 * @returns {HTMLElement} The created block element.
 */
export function addChartBlock(options) {
    const block = document.createElement('div');
    block.className = 'content-block';
    block.dataset.type = 'chart'; // Добавим тип для будущих улучшений
    block.style.height = '300px';
    block.style.width = '400px';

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