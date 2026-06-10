/* ═══════════════════════════════════════════════
   StreakForge — Settings View
   ═══════════════════════════════════════════════ */

import { getSettings, updateSettings, exportData, importData, resetAllData } from '../store.js';
import { requestNotificationPermission } from '../notifications.js';
import { showToast } from '../ui.js';
import { navigate } from '../router.js';

export function renderSettings() {
  const view = document.createElement('div');
  view.id = 'settings-view';

  const settings = getSettings();

  view.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Customize your experience</p>
    </div>

    <!-- Appearance -->
    <div class="settings-group">
      <div class="settings-group-title">Appearance</div>
      <div class="settings-item">
        <div class="settings-item-info">
          <span class="settings-item-label">Dark Mode</span>
          <span class="settings-item-desc">Use dark theme</span>
        </div>
        <label class="toggle">
          <input type="checkbox" id="toggle-theme" ${settings.theme === 'dark' ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>

    <!-- Notifications -->
    <div class="settings-group">
      <div class="settings-group-title">Notifications</div>
      <div class="settings-item">
        <div class="settings-item-info">
          <span class="settings-item-label">Enable Reminders</span>
          <span class="settings-item-desc">Get notified when streak is at risk</span>
        </div>
        <label class="toggle">
          <input type="checkbox" id="toggle-notifications" ${settings.notificationsEnabled ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="settings-item">
        <div class="settings-item-info">
          <span class="settings-item-label">First Reminder</span>
          <span class="settings-item-desc">Evening reminder time</span>
        </div>
        <input type="time" class="time-input" id="reminder-time-1" value="${settings.reminderTime1}" />
      </div>
      <div class="settings-item">
        <div class="settings-item-info">
          <span class="settings-item-label">Second Reminder</span>
          <span class="settings-item-desc">Late evening reminder time</span>
        </div>
        <input type="time" class="time-input" id="reminder-time-2" value="${settings.reminderTime2}" />
      </div>
      <div class="settings-item" style="flex-direction:column;gap:12px;align-items:stretch;">
        <div class="settings-item-info">
          <span class="settings-item-label">Test Notifications</span>
          <span class="settings-item-desc">Send a test reminder now</span>
        </div>
        <button class="btn btn-secondary btn-full" id="btn-test-notification">🔔 Send Test Reminder</button>
      </div>
    </div>

    <!-- Data -->
    <div class="settings-group">
      <div class="settings-group-title">Data</div>
      <div class="settings-item" style="flex-direction:column;gap:12px;align-items:stretch;">
        <div class="settings-item-info">
          <span class="settings-item-label">Export Data</span>
          <span class="settings-item-desc">Download your data as a JSON file for backup</span>
        </div>
        <button class="btn btn-secondary btn-full" id="btn-export">📥 Export Data</button>
      </div>
      <div class="settings-item" style="flex-direction:column;gap:12px;align-items:stretch;margin-top:8px;">
        <div class="settings-item-info">
          <span class="settings-item-label">Import Data</span>
          <span class="settings-item-desc">Restore from a previously exported JSON file</span>
        </div>
        <button class="btn btn-secondary btn-full" id="btn-import">📤 Import Data</button>
        <input type="file" id="import-file" accept=".json" style="display:none;" />
      </div>
    </div>

    <!-- Danger Zone -->
    <div class="settings-group">
      <div class="settings-group-title">Danger Zone</div>
      <div class="settings-item" style="flex-direction:column;gap:12px;align-items:stretch;">
        <div class="settings-item-info">
          <span class="settings-item-label">Reset Everything</span>
          <span class="settings-item-desc">Delete all tasks, streaks, and badges permanently</span>
        </div>
        <button class="btn btn-danger btn-full" id="btn-reset">🗑️ Reset All Data</button>
      </div>
    </div>
  `;

  // Theme toggle
  view.querySelector('#toggle-theme').addEventListener('change', (e) => {
    const theme = e.target.checked ? 'dark' : 'light';
    updateSettings({ theme });
    document.documentElement.setAttribute('data-theme', theme);
    showToast(`${theme === 'dark' ? '🌙' : '☀️'} ${theme.charAt(0).toUpperCase() + theme.slice(1)} mode`);
  });

  // Notifications toggle
  view.querySelector('#toggle-notifications').addEventListener('change', async (e) => {
    if (e.target.checked) {
      const perm = await requestNotificationPermission();
      if (perm !== 'granted') {
        e.target.checked = false;
        showToast('Notification permission denied', '⚠️');
        return;
      }
    }
    updateSettings({ notificationsEnabled: e.target.checked });
    showToast(e.target.checked ? 'Reminders enabled' : 'Reminders disabled', '🔔');
  });

  // Reminder times
  view.querySelector('#reminder-time-1').addEventListener('change', (e) => {
    updateSettings({ reminderTime1: e.target.value });
    showToast('First reminder updated', '⏰');
  });

  view.querySelector('#reminder-time-2').addEventListener('change', (e) => {
    updateSettings({ reminderTime2: e.target.value });
    showToast('Second reminder updated', '⏰');
  });

  // Test Notification
  view.querySelector('#btn-test-notification').addEventListener('click', async () => {
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      const { sendNotification } = await import('../notifications.js');
      sendNotification('🧪 Test Reminder', 'This is a test notification from StreakForge!');
      showToast('Test notification sent', '🔔');
    } else {
      showToast('Notification permission denied', '⚠️');
    }
  });

  // Export
  view.querySelector('#btn-export').addEventListener('click', () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streakforge-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!', '📥');
  });

  // Import
  const importBtn = view.querySelector('#btn-import');
  const importFile = view.querySelector('#import-file');
  importBtn.addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const success = importData(event.target.result);
      if (success) {
        showToast('Data imported successfully!', '✅');
        setTimeout(() => navigate('home'), 500);
      } else {
        showToast('Import failed — invalid file', '❌');
      }
    };
    reader.readAsText(file);
  });

  // Reset
  view.querySelector('#btn-reset').addEventListener('click', () => {
    if (confirm('⚠️ This will permanently delete ALL your data including tasks, streaks, and badges. Are you sure?')) {
      resetAllData();
      showToast('All data has been reset', '🗑️');
      setTimeout(() => navigate('home'), 500);
    }
  });

  return view;
}
