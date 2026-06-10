/* ═══════════════════════════════════════════════
   StreakForge — Home View
   ═══════════════════════════════════════════════ */

import {
  getTodayTasks, addTask, toggleTask, deleteTask,
  recalculateStreak, checkAndUnlockBadges,
} from '../store.js';
import { showToast, showBadgeModal, getDailyQuote } from '../ui.js';

export function renderHome() {
  const view = document.createElement('div');
  view.id = 'home-view';

  function render() {
    const tasks = getTodayTasks();
    const streakData = recalculateStreak();
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const progress = Math.min(completed / 3, 1);
    const circumference = 2 * Math.PI * 42;
    const dashOffset = circumference * (1 - progress);
    const hasStreak = streakData.current > 0;

    view.innerHTML = `
      <!-- Streak Counter -->
      <div class="streak-section">
        ${hasStreak ? '<div class="streak-fire">🔥</div>' : ''}
        <div class="streak-number ${hasStreak ? 'has-streak' : ''}">${streakData.current}</div>
        <div class="streak-label">${streakData.current === 1 ? 'Day Streak' : 'Day Streak'}</div>
      </div>

      <!-- Progress Ring -->
      <div class="progress-section">
        <div class="progress-ring-wrap">
          <svg class="progress-ring-svg" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="fire-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ff6b2b" />
                <stop offset="50%" stop-color="#ff4500" />
                <stop offset="100%" stop-color="#ffb347" />
              </linearGradient>
            </defs>
            <circle class="progress-ring-bg" cx="50" cy="50" r="42" />
            <circle class="progress-ring-fill" cx="50" cy="50" r="42"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${dashOffset}" />
          </svg>
          <div class="progress-ring-text">${completed}/3</div>
        </div>
      </div>
      <p class="progress-label">${completed >= 3 ? '✨ Goal reached!' : `Complete ${3 - completed} more to keep your streak`}</p>

      <!-- Quote -->
      <div class="quote-section">
        <p class="quote-text">"${getDailyQuote()}"</p>
      </div>

      <!-- Add Task -->
      <div class="task-input-area">
        <input type="text" class="task-input" id="task-input" 
          placeholder="What do you need to do today?" 
          maxlength="120"
          autocomplete="off" />
        <button class="btn-add" id="btn-add-task" aria-label="Add task">+</button>
      </div>

      <!-- Task List -->
      <div class="task-list-section">
        <div class="section-header">
          <h2 class="section-title">Today's Tasks</h2>
          <span class="task-count">${completed}/${total}</span>
        </div>

        ${total === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📝</div>
            <p class="empty-text">Add at least 3 tasks to start your day</p>
          </div>
        ` : `
          <div class="task-list" id="task-list">
            ${tasks.map(task => `
              <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input type="checkbox" class="task-checkbox" 
                  ${task.completed ? 'checked' : ''} 
                  data-task-id="${task.id}" />
                <span class="task-title">${escapeHtml(task.title)}</span>
                <button class="task-delete" data-delete-id="${task.id}" aria-label="Delete task">✕</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    // Add task
    const input = view.querySelector('#task-input');
    const addBtn = view.querySelector('#btn-add-task');

    function handleAdd() {
      const title = input.value.trim();
      if (!title) {
        input.focus();
        return;
      }
      addTask(title);
      input.value = '';
      input.focus();
      render();
      showToast('Task added!', '📝');
    }

    addBtn.addEventListener('click', handleAdd);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });

    // Toggle task
    view.querySelectorAll('.task-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const taskId = cb.dataset.taskId;
        const task = toggleTask(taskId);

        // Check badges
        const newBadges = checkAndUnlockBadges();
        if (newBadges.length > 0) {
          setTimeout(() => showBadgeModal(newBadges[0]), 300);
        }

        // Check if just completed 3
        const tasks = getTodayTasks();
        const completed = tasks.filter(t => t.completed).length;
        if (task.completed && completed === 3) {
          showToast('🔥 Daily goal reached! Streak saved!', '🎉', 3000);
        }

        render();
      });
    });

    // Delete task
    view.querySelectorAll('.task-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        deleteTask(btn.dataset.deleteId);
        render();
        showToast('Task removed', '🗑️');
      });
    });

    // Focus input
    setTimeout(() => input?.focus(), 100);
  }

  render();
  return view;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
