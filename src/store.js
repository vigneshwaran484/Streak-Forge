/* ═══════════════════════════════════════════════
   StreakForge — localStorage Data Store
   ═══════════════════════════════════════════════ */

const STORAGE_KEYS = {
  TASKS: 'sf_tasks',
  STREAK: 'sf_streak',
  BADGES: 'sf_badges',
  SETTINGS: 'sf_settings',
  HISTORY: 'sf_history',
};

export function getToday() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ── Tasks ── */

export function getTodayTasks() {
  const all = load(STORAGE_KEYS.TASKS, {});
  return all[getToday()] || [];
}

export function addTask(title) {
  const today = getToday();
  const all = load(STORAGE_KEYS.TASKS, {});
  if (!all[today]) all[today] = [];
  const task = { id: generateId(), title: title.trim(), completed: false, createdAt: Date.now() };
  all[today].push(task);
  save(STORAGE_KEYS.TASKS, all);
  return task;
}

export function toggleTask(taskId) {
  const today = getToday();
  const all = load(STORAGE_KEYS.TASKS, {});
  if (!all[today]) return null;
  const task = all[today].find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    save(STORAGE_KEYS.TASKS, all);
  }
  return task;
}

export function deleteTask(taskId) {
  const today = getToday();
  const all = load(STORAGE_KEYS.TASKS, {});
  if (!all[today]) return;
  all[today] = all[today].filter(t => t.id !== taskId);
  save(STORAGE_KEYS.TASKS, all);
}

export function getTasksForDate(dateStr) {
  const all = load(STORAGE_KEYS.TASKS, {});
  return all[dateStr] || [];
}

export function getCompletedCountForDate(dateStr) {
  const tasks = getTasksForDate(dateStr);
  return tasks.filter(t => t.completed).length;
}

export function getAllTaskDates() {
  const all = load(STORAGE_KEYS.TASKS, {});
  return Object.keys(all).sort();
}

/* ── Streak ── */

export function getStreakData() {
  const defaults = { current: 0, longest: 0, lastCompletedDate: null };
  return load(STORAGE_KEYS.STREAK, defaults);
}

export function recalculateStreak() {
  const all = load(STORAGE_KEYS.TASKS, {});
  const today = getToday();
  const yesterday = getDateOffset(-1);

  // Check today's status
  const todayTasks = all[today] || [];
  const todayCompleted = todayTasks.filter(t => t.completed).length >= 3;

  // Build streak by walking backwards
  let streak = 0;
  let checkDate = todayCompleted ? today : yesterday;

  while (true) {
    const tasks = all[checkDate] || [];
    const completed = tasks.filter(t => t.completed).length;
    if (completed >= 3) {
      streak++;
      checkDate = getDateOffset(-1, new Date(checkDate + 'T12:00:00'));
    } else {
      break;
    }
  }

  const streakData = load(STORAGE_KEYS.STREAK, { current: 0, longest: 0, lastCompletedDate: null });
  streakData.current = streak;
  if (streak > streakData.longest) streakData.longest = streak;
  if (todayCompleted) streakData.lastCompletedDate = today;
  save(STORAGE_KEYS.STREAK, streakData);

  return streakData;
}

function getDateOffset(days, from = new Date()) {
  const d = new Date(new Date(from).toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isStreakAtRisk() {
  const today = getToday();
  const todayTasks = getTodayTasks();
  const completed = todayTasks.filter(t => t.completed).length;
  const streakData = getStreakData();
  // Streak is at risk if user has an active streak but hasn't completed 3 today
  return streakData.current > 0 && completed < 3;
}

/* ── Badges ── */

const BADGE_DEFINITIONS = [
  { id: 'first_flame', name: 'First Flame', icon: '🔥', desc: 'Complete your first day', trigger: 'streak', value: 1 },
  { id: 'momentum', name: 'Momentum', icon: '⚡', desc: '3-day streak', trigger: 'streak', value: 3 },
  { id: 'week_warrior', name: 'Week Warrior', icon: '🏆', desc: '7-day streak', trigger: 'streak', value: 7 },
  { id: 'diamond_grind', name: 'Diamond Grind', icon: '💎', desc: '14-day streak', trigger: 'streak', value: 14 },
  { id: 'monthly_master', name: 'Monthly Master', icon: '👑', desc: '30-day streak', trigger: 'streak', value: 30 },
  { id: 'century_club', name: 'Century Club', icon: '🌟', desc: '100-day streak', trigger: 'streak', value: 100 },
  { id: 'overachiever', name: 'Overachiever', icon: '🚀', desc: 'Complete 5+ tasks in a day', trigger: 'daily', value: 5 },
  { id: 'task_machine', name: 'Task Machine', icon: '📋', desc: 'Complete 10+ tasks in a day', trigger: 'daily', value: 10 },
  { id: 'perfect_week', name: 'Perfect Week', icon: '🎯', desc: '7 consecutive days, all tasks done', trigger: 'perfect_week', value: 7 },
];

export function getBadgeDefinitions() {
  return BADGE_DEFINITIONS;
}

export function getUnlockedBadges() {
  return load(STORAGE_KEYS.BADGES, {});
}

export function checkAndUnlockBadges() {
  const unlocked = load(STORAGE_KEYS.BADGES, {});
  const streakData = recalculateStreak();
  const todayCompleted = getTodayTasks().filter(t => t.completed).length;
  const newBadges = [];

  for (const badge of BADGE_DEFINITIONS) {
    if (unlocked[badge.id]) continue;

    let earned = false;

    if (badge.trigger === 'streak') {
      earned = streakData.current >= badge.value;
    } else if (badge.trigger === 'daily') {
      earned = todayCompleted >= badge.value;
    } else if (badge.trigger === 'perfect_week') {
      earned = checkPerfectWeek();
    }

    if (earned) {
      unlocked[badge.id] = { unlockedAt: new Date().toISOString() };
      newBadges.push(badge);
    }
  }

  if (newBadges.length > 0) {
    save(STORAGE_KEYS.BADGES, unlocked);
  }

  return newBadges;
}

function checkPerfectWeek() {
  const all = load(STORAGE_KEYS.TASKS, {});
  for (let i = 0; i < 7; i++) {
    const date = getDateOffset(-i);
    const tasks = all[date] || [];
    if (tasks.length === 0) return false;
    if (tasks.some(t => !t.completed)) return false;
  }
  return true;
}

/* ── Settings ── */

const DEFAULT_SETTINGS = {
  theme: 'dark',
  reminderTime1: '20:00',
  reminderTime2: '22:00',
  notificationsEnabled: true,
};

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...load(STORAGE_KEYS.SETTINGS, {}) };
}

export function updateSettings(partial) {
  const settings = getSettings();
  Object.assign(settings, partial);
  save(STORAGE_KEYS.SETTINGS, settings);
  return settings;
}

/* ── Stats ── */

export function getStats() {
  const all = load(STORAGE_KEYS.TASKS, {});
  const streakData = getStreakData();
  const badges = getUnlockedBadges();

  let totalTasks = 0;
  let totalCompleted = 0;
  let activeDays = 0;

  for (const date of Object.keys(all)) {
    const tasks = all[date];
    if (tasks.length > 0) activeDays++;
    totalTasks += tasks.length;
    totalCompleted += tasks.filter(t => t.completed).length;
  }

  return {
    currentStreak: streakData.current,
    longestStreak: streakData.longest,
    totalTasks,
    totalCompleted,
    activeDays,
    badgesEarned: Object.keys(badges).length,
    totalBadges: BADGE_DEFINITIONS.length,
  };
}

/* ── Export / Import ── */

export function exportData() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks: load(STORAGE_KEYS.TASKS, {}),
    streak: load(STORAGE_KEYS.STREAK, {}),
    badges: load(STORAGE_KEYS.BADGES, {}),
    settings: load(STORAGE_KEYS.SETTINGS, {}),
  };
  return JSON.stringify(data, null, 2);
}

export function importData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (data.version !== 1) throw new Error('Unsupported version');
    if (data.tasks) save(STORAGE_KEYS.TASKS, data.tasks);
    if (data.streak) save(STORAGE_KEYS.STREAK, data.streak);
    if (data.badges) save(STORAGE_KEYS.BADGES, data.badges);
    if (data.settings) save(STORAGE_KEYS.SETTINGS, data.settings);
    return true;
  } catch (e) {
    console.error('Import failed:', e);
    return false;
  }
}

export function resetAllData() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}

/* ── Week Data (for charts) ── */

export function getWeekData() {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const date = getDateOffset(-i);
    const d = new Date(date + 'T12:00:00');
    days.push({
      date,
      label: dayNames[d.getDay()],
      completed: getCompletedCountForDate(date),
      total: getTasksForDate(date).length,
      isToday: i === 0,
    });
  }
  return days;
}

/* ── Month Data (for heatmap) ── */

export function getMonthData() {
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const startPad = firstDay.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  // padding for start
  for (let i = 0; i < startPad; i++) {
    cells.push({ date: null, count: 0, level: 0 });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const count = getCompletedCountForDate(dateStr);
    let level = 0;
    if (count >= 1) level = 1;
    if (count >= 3) level = 2;
    if (count >= 5) level = 3;
    if (count >= 8) level = 4;
    cells.push({ date: dateStr, count, level });
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return { cells, monthName: monthNames[month], year };
}

/* ── History ── */

export function getHistoryDays(limit = 30) {
  const all = load(STORAGE_KEYS.TASKS, {});
  const dates = Object.keys(all).sort().reverse().slice(0, limit);
  return dates.map(date => {
    const tasks = all[date];
    const completed = tasks.filter(t => t.completed).length;
    return {
      date,
      tasks,
      completed,
      total: tasks.length,
      metGoal: completed >= 3,
    };
  });
}
