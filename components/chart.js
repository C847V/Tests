// /components/chart.js (Финальная версия с карточками оценок)

import { BaseBlock } from './BaseBlock.js';
import { studentsDB } from '../database/students.js';

function createCombinedTableHTML(student, options) {
    const showFab = options.includes('fab-table');
    const showMmse = options.includes('mmse-table');
    if (!showFab && !showMmse) return '';
    const history = student.testHistory || [];
    const title = `${student.name} - 検査結果 (表)`;
    let headerHtml = '<th>検査日</th>';
    if (showFab) headerHtml += '<th>FAB点数</th>';
    if (showMmse) headerHtml += '<th>MMSE点数</th>';
    let bodyHtml = '';
    if (history.length === 0) {
        const colspan = 1 + (showFab ? 1 : 0) + (showMmse ? 1 : 0);
        bodyHtml = `<tr><td colspan="${colspan}">データがありません</td></tr>`;
    } else {
        history.forEach(record => {
            bodyHtml += `<tr><td>${record.date}</td>`;
            if (showFab) bodyHtml += `<td>${record.fab || 'N/A'}</td>`;
            if (showMmse) bodyHtml += `<td>${record.mmse || 'N/A'}</td>`;
            bodyHtml += '</tr>';
        });
    }
    return `<div class="chart-container"><h4>${title}</h4><table class="chart-table"><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
}

function createGraphHTML(student, type) {
    const history = student.testHistory || [];
    const title = type === 'fab' ? 'FAB (グラフ)' : 'MMSE (グラフ)';
    const scoreKey = type;
    const maxScore = type === 'fab' ? 18 : 30;
    if (history.length === 0) {
        return `<div class="chart-container"><h4>${student.name} - ${title}</h4><div class="line-chart-container"><p class="no-data-message">データがありません</p></div></div>`;
    }
    const SVG_WIDTH = 300; const SVG_HEIGHT = 120; const PADDING = 20;
    const CHART_WIDTH = SVG_WIDTH - PADDING * 2; const CHART_HEIGHT = SVG_HEIGHT - PADDING * 2;
    const points = history.map((record, index) => {
        const x = (history.length > 1) ? PADDING + (index / (history.length - 1)) * CHART_WIDTH : SVG_WIDTH / 2;
        const y = (SVG_HEIGHT - PADDING) - (record[scoreKey] / maxScore) * CHART_HEIGHT;
        return { x, y, score: record[scoreKey], date: record.date.substring(5).replace('-', '/') };
    });
    const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
    const circles = points.map(p => `<circle class="line-chart-point" cx="${p.x}" cy="${p.y}" r="4" />`).join('');
    const scores = points.map(p => `<text class="line-chart-score" x="${p.x}" y="${p.y - 8}">${p.score}</text>`).join('');
    const labels = points.map(p => `<text class="line-chart-label" x="${p.x}" y="${SVG_HEIGHT}">${p.date}</text>`).join('');
    const svgContent = `<svg class="line-chart-svg" viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" preserveAspectRatio="xMidYMid meet"><g class="grid-lines"><line x1="${PADDING}" y1="${SVG_HEIGHT - PADDING}" x2="${SVG_WIDTH - PADDING}" y2="${SVG_HEIGHT - PADDING}"></line><line x1="${PADDING}" y1="${PADDING / 2}" x2="${PADDING}" y2="${SVG_HEIGHT - PADDING}"></line></g><polyline class="line-chart-line" points="${polylinePoints}" />${circles}${scores}${labels}</svg>`;
    return `<div class="chart-container"><h4>${student.name} - ${title}</h4><div class="line-chart-container">${svgContent}</div></div>`;
}

const statsMap = {
    readingWriting: { label: '学習教材【読み書き】', unit: '点' },
    calculation: { label: '学習教材【計算】', unit: '点' },
    sessions: { label: '学習回数', unit: '回' }
};

// --- НАЧАЛО ИЗМЕНЕНИЙ: Переделываем функцию для создания карточек ---
function createCombinedStatsHTML(student, options, month) {
    const statOptions = options.filter(opt => statsMap[opt]);
    if (statOptions.length === 0) return '';

    let dateHtml = '<div class="stats-date-placeholder">月を選択</div>';
    if (month) {
        const [year, monthNum] = month.split('-');
        dateHtml = `
            <div class="stats-date-year">${year}年</div>
            <div class="stats-date-month">${parseInt(monthNum, 10)}月</div>
        `;
    }

    // Создаем карточки для каждого показателя
    const itemsHtml = statOptions.map(key => {
        const statInfo = statsMap[key];
        const value = student[key] || 0;
        return `
            <div class="stat-item">
                <div class="stat-label">${statInfo.label}</div>
                <div class="stat-value-small">${value}<span class="stat-unit">${statInfo.unit}</span></div>
            </div>
        `;
    }).join('');

    // Собираем все в новую структуру
    return `
        <div class="chart-container stats-block-container">
            <div class="stats-grid-container">
                <div class="stats-date-column">${dateHtml}</div>
                <div class="stats-items-column">${itemsHtml}</div>
            </div>
        </div>
    `;
}
// --- КОНЕЦ ИЗМЕНЕНИЙ ---

export class ChartBlock extends BaseBlock {
    renderContent(dataForBlock) {
        const { options, month, appState = { selectedStudentIds: [] } } = dataForBlock;
        const selectedStudents = studentsDB.filter(s => appState.selectedStudentIds.includes(s.id));
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'content-wrapper';
        contentWrapper.style.cssText = "padding: 10px; display: flex; flex-direction: column; gap: 20px;";

        if (selectedStudents.length === 0) {
            contentWrapper.innerHTML = '<p class="no-data-message">学習者が選択されていません。</p>';
        } else if (!options || options.length === 0) {
            contentWrapper.innerHTML = '<p class="no-data-message">表示する項目を選択してください。</p>';
        } else {
            const student = selectedStudents[0];
            const tableOptions = options.filter(opt => opt.endsWith('-table'));
            if (tableOptions.length > 0) {
                contentWrapper.insertAdjacentHTML('beforeend', createCombinedTableHTML(student, tableOptions));
            }
            const statOptions = options.filter(opt => statsMap[opt]);
            if (statOptions.length > 0) {
                contentWrapper.insertAdjacentHTML('beforeend', createCombinedStatsHTML(student, statOptions, month));
            }
            options.forEach(optionValue => {
                if (tableOptions.includes(optionValue) || statOptions.includes(optionValue)) return;
                let chartHtml = '';
                if (optionValue === 'fab-graph') chartHtml = createGraphHTML(student, 'fab');
                else if (optionValue === 'mmse-graph') chartHtml = createGraphHTML(student, 'mmse');
                if (chartHtml) contentWrapper.insertAdjacentHTML('beforeend', chartHtml);
            });
        }
        return contentWrapper;
    }
}