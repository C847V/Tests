// /components/template.js

import { addTextBlock, addDividerBlock } from './text.js';
import { addImageBlock } from './image.js';

/**
 * Возвращает "чертежи" для интерактивных блоков внутри шаблонов.
 */
function getTemplateBlocks() {
    return {
        'templates/standard.html': [
            // Пустой шаблон не содержит интерактивных блоков в <article>
        ],
        'templates/standard-filled.html': [
            {
                createFn: addTextBlock,
                position: { top: '365px', left: '40px' },
                size: { width: 'calc(100% - 80px)' },
                data: { tag: 'h2', content: '<h2 class="standard-heading2-01" contenteditable="true">学習療法とは</h2>' }
            },
            {
                createFn: addTextBlock,
                position: { top: '428px', left: '40px' },
                size: { width: 'calc(100% - 80px)' },
                data: { tag: 'p', content: '<p class="standard-text" contenteditable="true">「学習療法」とは、東北大学の川島隆太教授による最先端の脳科学研究の知見のもとに、東北大学と福岡県の特別養護老人ホーム永寿園様、そして、学習療法センターの三者による共同研究の結果誕生したプログラムを活用したもので、認知症の進行抑止・改善をはかる非薬物療法として、日本とアメリカの高齢者介護施設で活用いただいております。<br>学習療法は、脳を活性化することで、ご高齢者の自立支援をはかるとともに、関わる介護スタッフの成長ややりがいにもつながり、さらには施設全体のケア力の向上や、ご家族の喜び、地域貢献にもつながるものです。<br>学習療法センターは、高齢者介護施設と契約を結んで、教材やノウハウなどのプログラムを提供しています。</p>' }
            },
            {
                createFn: addDividerBlock,
                position: { top: '600px', left: '40px' },
                size: { width: 'calc(100% - 80px)' },
                data: {}
            },
            {
                createFn: addImageBlock,
                position: { top: '620px', left: '40px' },
                size: { width: 'calc(50% - 55px)', height: '180px' },
                data: { type: 'url', value: 'assets/templates_img/examble-standard-01@2x.png' }
            },
            {
                createFn: addImageBlock,
                position: { top: '620px', left: 'calc(50% + 15px)' },
                size: { width: 'calc(50% - 55px)', height: '180px' },
                data: { type: 'url', value: 'assets/templates_img/examble-standard-02@2x.jpg' }
            },
            {
                createFn: addTextBlock,
                position: { top: '808px', left: '40px' },
                size: { width: 'calc(100% - 80px)' },
                data: { tag: 'h2', content: '<h2 class="standard-heading2-01" contenteditable="true">学習療法の効果</h2>' }
            },
            {
                createFn: addTextBlock,
                position: { top: '872px', left: '40px' },
                size: { width: 'calc(50% - 55px)' },
                data: { 
                    tag: 'div', 
                    content: `
                        <div class="standard-text-wrap">
                            <p class="standard-text" contenteditable="true">学習者の変化は、脳機能検査の数値の改善だけでなく、生活面にもあらわれます。脳機能が改善、活性化することにより、その人らしさが戻り、生活の質（QOL）が向上していきます。</p>
                            <ul class="standard-unordered-list-01">
                                <li class="standard-unordered-list-item-01" contenteditable="true">笑顔が増え、表情が豊かになった。</li>
                                <li class="standard-unordered-list-item-01" contenteditable="true">コミュニケーションが増えた。</li>
                                <li class="standard-unordered-list-item-01" contenteditable="true">自分の意志を積極的に示すようになった。</li>
                                <li class="standard-unordered-list-item-01" contenteditable="true">スタッフにご自分から話しかけてきたり、ご利用者同士で談笑するようになった。</li>
                            </ul>
                        </div>
                    `
                }
            },
            {
                createFn: addImageBlock,
                position: { top: '886px', left: 'calc(50% + 15px)' },
                size: { width: 'calc(50% - 55px)', height: '220px' },
                data: { type: 'url', value: 'assets/templates_img/examble-standard-03@2x.jpg' }
            }
        ]
    };
}

/**
 * Загружает шаблон, разделяя его на фон и интерактивные блоки.
 */
async function applyPageTemplate(path, canvas) {
    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`Failed to load template: ${response.statusText}`);
        const htmlText = await response.text();
        
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');
        const templateRoot = doc.querySelector('#standard');

        canvas.innerHTML = '';
        canvas.classList.remove('template-mode');

        const background = document.createElement('div');
        background.className = 'template-background';
        const header = templateRoot.querySelector('.standard-header-01');
        const footer = templateRoot.querySelector('.standard-footer-01');
        if (header) background.appendChild(header.cloneNode(true));
        if (footer) background.appendChild(footer.cloneNode(true));
        canvas.appendChild(background);

        const templateBlocks = getTemplateBlocks()[path];
        if (templateBlocks) {
            templateBlocks.forEach(blockInfo => {
                document.dispatchEvent(new CustomEvent('addBlockFromTemplate', {
                    detail: {
                        createFn: blockInfo.createFn,
                        data: blockInfo.data,
                        options: {
                            position: blockInfo.position,
                            size: blockInfo.size
                        }
                    }
                }));
            });
        }

    } catch (error) {
        console.error('Error applying page template:', error);
    }
}

export function initPageTemplateSelector() {
    const pageTemplatesContainer = document.getElementById('page-templates-container');
    const canvas = document.getElementById('canvas');
    const templates = [
        { name: '標準 (空)', path: 'templates/standard.html' },
        { name: '標準 (サンプル入)', path: 'templates/standard-filled.html' },
    ];

    if (pageTemplatesContainer) {
        templates.forEach(template => {
            const button = document.createElement('button');
            button.className = 'page-template-btn';
            button.textContent = template.name;
            // ИЗМЕНЕНИЕ: Убираем confirm() для мгновенного применения
            button.addEventListener('click', () => {
                applyPageTemplate(template.path, canvas);
            });
            pageTemplatesContainer.appendChild(button);
        });
    }
}