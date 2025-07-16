// /components/chart.js

/**
 * Creates and returns a chart block element based on selected options.
 * @param {string[]} options - An array of selected option names from the sidebar form.
 * @returns {HTMLElement} The created block element.
 */
export function addChartBlock(options) {
    const block = document.createElement('div');
    block.className = 'content-block';
    // Charts can be larger by default
    block.style.height = '300px';
    block.style.width = '400px';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    contentWrapper.style.padding = '0';

    // In a real-world application, you would use a charting library (like Chart.js or D3.js)
    // to generate a real, interactive chart based on the `options` object.
    // For this example, we'll just use a placeholder image.
    const imageDiv = document.createElement('div');
    imageDiv.className = 'image-container';
    
    // Simple logic to choose a placeholder image based on selected options
    if (options.includes('FAB(グラフ)')) {
        // A placeholder for the FAB graph
        imageDiv.style.backgroundImage = `url(https://i.imgur.com/2k9v3Sg.png)`;
    } else if (options.includes('MMSE(グラフ)')) {
        // A placeholder for the MMSE graph
        imageDiv.style.backgroundImage = `url(https://i.imgur.com/B4J4d2H.png)`;
    } else {
        // A default placeholder if no specific graph is chosen
        imageDiv.style.backgroundImage = `url(https://via.placeholder.com/400x300/cccccc/969696.png?text=Generated+Chart)`;
    }
    
    contentWrapper.appendChild(imageDiv);
    block.appendChild(contentWrapper);
    
    return block;
}