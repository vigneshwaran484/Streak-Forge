/* ═══════════════════════════════════════════════
   StreakForge — Notifications
   ═══════════════════════════════════════════════ */

import { isStreakAtRisk, getSettings, getTodayTasks, updateSettings, getToday } from './store.js';

let checkInterval = null;

export function requestNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve('denied');
  if (Notification.permission === 'granted') return Promise.resolve('granted');
  if (Notification.permission === 'denied') return Promise.resolve('denied');
  return Notification.requestPermission();
}

export function sendNotification(title, body) {
  // Always trigger a fallback alert so it is guaranteed to be seen if notifications fail/are disabled
  try {
    alert(`${title}\n\n${body}`);
  } catch (e) {
    console.error('Alert failed:', e);
  }

  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const options = {
    body,
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: 'streakforge-reminder',
    renotify: true,
  };

  try {
    // Try standard Notification constructor first (works on desktop Chrome/Safari/Firefox)
    new Notification(title, options);
  } catch (e) {
    console.warn('Standard Notification constructor failed, trying service worker:', e);
    // Fallback to Service Worker if standard constructor fails (needed for mobile browsers/PWAs)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((registration) => {
        if (registration) {
          registration.showNotification(title, options).catch((err) => {
            console.error('Service Worker showNotification failed:', err);
          });
        }
      }).catch((err) => {
        console.error('Error getting Service Worker registration:', err);
      });
    }
  }
}

export function startStreakMonitor() {
  // Check every minute
  if (checkInterval) clearInterval(checkInterval);

  checkInterval = setInterval(() => {
    const settings = getSettings();
    if (!settings.notificationsEnabled) return;

    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();

    // Helper to check if now is past a reminder time
    const isPastTime = (timeStr) => {
      if (!timeStr) return false;
      const [h, m] = timeStr.split(':').map(Number);
      return currentHour > h || (currentHour === h && currentMin >= m);
    };

    const todayTasks = getTodayTasks();
    const completed = todayTasks.filter(t => t.completed).length;

    if (completed >= 3) return; // Already met goal

    const today = getToday();

    // Check First Reminder
    if (isPastTime(settings.reminderTime1) && settings.lastReminderSent1 !== today) {
      if (isStreakAtRisk()) {
        sendNotification(
          '🔥 Your streak is at risk!',
          `You've completed ${completed}/3 tasks today. Don't break your streak!`
        );
      } else {
        sendNotification(
          "📋 Don't forget your tasks!",
          `You've completed ${completed}/3 tasks today. Keep going!`
        );
      }
      updateSettings({ lastReminderSent1: today });
    }

    // Check Second Reminder
    if (isPastTime(settings.reminderTime2) && settings.lastReminderSent2 !== today) {
      if (isStreakAtRisk()) {
        sendNotification(
          '🔥 Your streak is at risk!',
          `You've completed ${completed}/3 tasks today. Don't break your streak!`
        );
      } else {
        sendNotification(
          "📋 Don't forget your tasks!",
          `You've completed ${completed}/3 tasks today. Keep going!`
        );
      }
      updateSettings({ lastReminderSent2: today });
    }
  }, 60000); // Check every minute
}

export function stopStreakMonitor() {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
}
