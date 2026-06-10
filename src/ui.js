/* ═══════════════════════════════════════════════
   StreakForge — Toast & UI Utilities
   ═══════════════════════════════════════════════ */

export function showToast(message, icon = '✨', duration = 2500) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span> ${message}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function showBadgeModal(badge) {
  const modal = document.getElementById('badge-modal');
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-badge-icon">${badge.icon}</div>
      <h2 class="modal-title">Badge Unlocked!</h2>
      <p class="modal-desc"><strong>${badge.name}</strong> — ${badge.desc}</p>
      <button class="modal-dismiss" id="modal-close">Awesome!</button>
    </div>
  `;

  spawnConfetti();

  const closeBtn = document.getElementById('modal-close');
  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}

export function spawnConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti';
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:300;overflow:hidden;';
  document.body.appendChild(container);

  const colors = ['#ff6b2b', '#ffd700', '#ff4500', '#ffb347', '#8b5cf6', '#34d399', '#4e8eff', '#ec4899'];

  for (let i = 0; i < 50; i++) {
    const piece = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 0.5;
    const size = 6 + Math.random() * 8;
    const rotation = Math.random() * 360;

    piece.style.cssText = `
      position: absolute;
      top: -20px;
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation: confetti-fall ${1 + Math.random() * 1.5}s ease-out ${delay}s forwards;
      transform: rotate(${rotation}deg);
    `;
    container.appendChild(piece);
  }

  setTimeout(() => container.remove(), 3000);
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;

  const yest = new Date(now);
  yest.setDate(yest.getDate() - 1);
  const yYear = yest.getFullYear();
  const yMonth = String(yest.getMonth() + 1).padStart(2, '0');
  const yDay = String(yest.getDate()).padStart(2, '0');
  const yesterday = `${yYear}-${yMonth}-${yDay}`;

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';

  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Small daily improvements are the key to staggering long-term results.",
  "Don't count the days, make the days count.",
  "Success is the sum of small efforts repeated day in and day out.",
  "The only way to do great work is to love what you do.",
  "A journey of a thousand miles begins with a single step.",
  "It does not matter how slowly you go as long as you do not stop.",
  "You don't have to be great to start, but you have to start to be great.",
  "The harder you work, the luckier you get.",
  "Push yourself because no one else is going to do it for you.",
  "Every accomplishment starts with the decision to try.",
  "What you do today can improve all your tomorrows.",
  "Consistency is what transforms average into excellence.",
  "Dream big. Start small. Act now.",
  "You are one task away from changing your entire day.",
];

export function getDailyQuote() {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}
