/* ═══════════════════════════════════════════════
   StreakForge — Notifications
   ═══════════════════════════════════════════════ */

import { isStreakAtRisk, getSettings, getTodayTasks } from './store.js';

let checkInterval = null;

export function requestNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve('denied');
  if (Notification.permission === 'granted') return Promise.resolve('granted');
  if (Notification.permission === 'denied') return Promise.resolve('denied');
  return Notification.requestPermission();
}

export function sendNotification(title, body, icon = '🔥') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'streakforge-reminder',
      renotify: true,
    });
  } catch (e) {
    // Fallback for environments where Notification constructor fails
    console.log('Notification failed:', e);
  }
}

export function startStreakMonitor() {
  // Check every minute
  if (checkInterval) clearInterval(checkInterval);

  checkInterval = setInterval(() => {
    const settings = getSettings();
    if (!settings.notificationsEnabled) return;

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const todayTasks = getTodayTasks();
    const completed = todayTasks.filter(t => t.completed).length;

    if (completed >= 3) return; // Already met goal

    // Check if it's reminder time (within 1 minute window)
    if (currentTime === settings.reminderTime1 || currentTime === settings.reminderTime2) {
      if (isStreakAtRisk()) {
        sendNotification(
          '🔥 Your streak is at risk!',
          `You've completed ${completed}/3 tasks today. Don't break your streak!`
        );
      } else if (completed < 3) {
        sendNotification(
          '📋 Don\'t forget your tasks!',
          `You've completed ${completed}/3 tasks today. Keep going!`
        );
      }
    }
  }, 60000); // Check every minute
}

export function stopStreakMonitor() {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
}
