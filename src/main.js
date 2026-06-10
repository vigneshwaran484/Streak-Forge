/* ═══════════════════════════════════════════════
   StreakForge — Main Entry Point
   ═══════════════════════════════════════════════ */

import './style.css';
import { registerRoute, initRouter } from './router.js';
import { renderHome } from './views/home.js';
import { renderReports } from './views/reports.js';
import { renderBadges } from './views/badges.js';
import { renderSettings } from './views/settings.js';
import { getSettings, recalculateStreak } from './store.js';
import { requestNotificationPermission, startStreakMonitor } from './notifications.js';

// ── Apply saved theme ──
const settings = getSettings();
document.documentElement.setAttribute('data-theme', settings.theme);

// ── Recalculate streak on load ──
recalculateStreak();

// ── Build Navbar ──
function buildNavbar() {
  const navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <a class="nav-item" data-route="home" href="#home">
      <span class="nav-icon">🏠</span>
      <span class="nav-label">Home</span>
    </a>
    <a class="nav-item" data-route="reports" href="#reports">
      <span class="nav-icon">📊</span>
      <span class="nav-label">Reports</span>
    </a>
    <a class="nav-item" data-route="badges" href="#badges">
      <span class="nav-icon">🏅</span>
      <span class="nav-label">Badges</span>
    </a>
    <a class="nav-item" data-route="settings" href="#settings">
      <span class="nav-icon">⚙️</span>
      <span class="nav-label">Settings</span>
    </a>
  `;
}

// ── Register Routes ──
registerRoute('home', renderHome);
registerRoute('reports', renderReports);
registerRoute('badges', renderBadges);
registerRoute('settings', renderSettings);

// ── Initialize ──
buildNavbar();
initRouter('home');

// ── Notification Permission & Monitor ──
if (settings.notificationsEnabled) {
  requestNotificationPermission().then((perm) => {
    if (perm === 'granted') {
      startStreakMonitor();
    }
  });
}

// ── Register Service Worker (PWA) ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed, app still works
    });
  });
}
