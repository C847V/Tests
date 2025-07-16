import { makeInteractive } from '../utils/interactions.js';

/**
 * Returns an array of text templates for the accordion.
 * @returns {Array<object>}
 */
export function getTextTemplates() {
    // ИЗМЕНЕНО: Добавлены новые шаблоны
    return [
        {
            name: 'Elegant Title',
            data: { tag: 'h1', content: 'The Art of Simplicity' }
        },
        {
            name: 'Modern Subtitle',
            data: { tag: 'h2', content: 'Discovering the Core Principles' }
        },
        {
            name: 'Standard Paragraph',
            data: { tag: 'p', content: 'This is a standard paragraph. You can edit this text to fit your needs.' }
        },
        {
            name: 'Short Text (100 char)',
            data: { tag: 'p', content: 'A short, concise text block, perfect for brief introductions or captions. Just under 100 characters.' }
        },
        {
            name: 'Long Text (999 char)',
            data: { tag: 'p', content: 'This is a much longer text block designed to test the automatic height adjustment and wrapping capabilities of the content container. It contains nearly one thousand characters to simulate a large body of text that a user might want to include in their document. The purpose of this template is to ensure that as the user types or pastes content, the block gracefully expands vertically to accommodate the new lines, without overflowing or creating unwanted scrollbars within the block itself. This behavior is crucial for a good user experience, as it provides a seamless and intuitive way to manage content of varying lengths. The block should grow naturally, pushing down any content below it on the canvas, while still being constrained by the overall page boundaries. This extensive text serves as a practical and robust test case for the dynamic layout system, verifying that all constraints and resizing logics are functioning as expected under heavy load. We check every aspect of it now.' }
        }
    ];
}

/**
 * Creates and returns a text block element.
 * @param {object} data - Template data {tag, content}.
 * @returns {HTMLElement} The created block element.
 */
export function addTextBlock(data) {
    const block = document.createElement('div');
    block.className = 'content-block is-text'; // ИЗМЕНЕНО: Добавлен класс

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'content-wrapper';
    
    const editableElement = document.createElement(data.tag);
    editableElement.contentEditable = true;
    editableElement.innerHTML = data.content;
    
    editableElement.addEventListener('mousedown', (e) => e.stopPropagation());

    contentWrapper.appendChild(editableElement);
    block.appendChild(contentWrapper);
    
    return block;
}