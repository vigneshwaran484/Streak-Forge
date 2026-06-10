/* ═══════════════════════════════════════════════
   StreakForge — Reports View
   ═══════════════════════════════════════════════ */

import { getStats, getWeekData, getMonthData, getHistoryDays } from '../store.js';
import { formatDate } from '../ui.js';

export function renderReports() {
  const view = document.createElement('div');
  view.id = 'reports-view';

  const stats = getStats();
  const weekData = getWeekData();
  const monthData = getMonthData();
  const history = getHistoryDays(20);

  // Calculate max for bar chart scaling
  const maxCompleted = Math.max(...weekData.map(d => d.completed), 3);

  view.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Reports</h1>
      <p class="page-subtitle">Your productivity journey</p>
    </div>

    <!-- Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${stats.currentStreak}</div>
        <div class="stat-label">Current Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${stats.longestStreak}</div>
        <div class="stat-label">Best Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${stats.totalCompleted}</div>
        <div class="stat-label">Tasks Done</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${stats.activeDays}</div>
        <div class="stat-label">Active Days</div>
      </div>
    </div>

    <!-- Weekly Bar Chart -->
    <div class="chart-container">
      <h3 class="chart-title">This Week</h3>
      <div class="bar-chart">
        ${weekData.map(day => {
          const height = day.completed > 0 ? Math.max((day.completed / maxCompleted) * 100, 8) : 4;
          return `
            <div class="bar-col">
              <span class="bar-value">${day.completed || ''}</span>
              <div class="bar ${day.isToday ? 'today' : ''}" style="height: ${height}%"></div>
              <span class="bar-label">${day.label}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Monthly Heatmap -->
    <div class="chart-container">
      <h3 class="chart-title">${monthData.monthName} ${monthData.year}</h3>
      <div class="heatmap-day-labels">
        ${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<span class="heatmap-day-label">${d}</span>`).join('')}
      </div>
      <div class="heatmap">
        ${monthData.cells.map(cell => {
          if (!cell.date) return `<div class="heatmap-day" style="visibility: hidden;"></div>`;
          return `<div class="heatmap-day level-${cell.level}" title="${cell.date}: ${cell.count} tasks"></div>`;
        }).join('')}
      </div>
      <div class="heatmap-legend">
        <span>Less</span>
        <div class="heatmap-legend-box" style="background: var(--bg-glass);"></div>
        <div class="heatmap-legend-box" style="background: rgba(255,107,43,0.2);"></div>
        <div class="heatmap-legend-box" style="background: rgba(255,107,43,0.4);"></div>
        <div class="heatmap-legend-box" style="background: rgba(255,107,43,0.6);"></div>
        <div class="heatmap-legend-box" style="background: rgba(255,107,43,0.85);"></div>
        <span>More</span>
      </div>
    </div>

    <!-- History -->
    <div class="section-header" style="margin-top: var(--sp-5);">
      <h2 class="section-title">History</h2>
    </div>

    ${history.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        <p class="empty-text">No history yet — start completing tasks!</p>
      </div>
    ` : `
      <div class="history-list" id="history-list">
        ${history.map(day => `
          <div class="history-item" data-date="${day.date}">
            <div class="history-header">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="history-badge ${day.metGoal ? '' : 'incomplete'}"></span>
                <span class="history-date">${formatDate(day.date)}</span>
              </div>
              <span class="history-stats">
                ${day.completed}/${day.total} done
                <span style="font-size:0.7rem;transition:transform 0.2s;">▾</span>
              </span>
            </div>
            <div class="history-details">
              ${day.tasks.map(t => `
                <div class="history-task">
                  <span class="history-task-icon">${t.completed ? '✅' : '⬜'}</span>
                  <span>${escapeHtml(t.title)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;

  // Bind expand/collapse
  view.querySelectorAll('.history-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.history-item');
      item.classList.toggle('expanded');
    });
  });

  return view;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
