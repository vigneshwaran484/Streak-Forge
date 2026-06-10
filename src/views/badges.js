/* ═══════════════════════════════════════════════
   StreakForge — Badges View
   ═══════════════════════════════════════════════ */

import { getBadgeDefinitions, getUnlockedBadges } from '../store.js';
import { showBadgeModal } from '../ui.js';

export function renderBadges() {
  const view = document.createElement('div');
  view.id = 'badges-view';

  const badges = getBadgeDefinitions();
  const unlocked = getUnlockedBadges();
  const unlockedCount = Object.keys(unlocked).length;

  view.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Badges</h1>
      <p class="page-subtitle">${unlockedCount}/${badges.length} unlocked — keep pushing!</p>
    </div>

    <div class="badges-grid">
      ${badges.map(badge => {
        const isUnlocked = !!unlocked[badge.id];
        const unlockDate = isUnlocked ? new Date(unlocked[badge.id].unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;
        return `
          <div class="badge-card ${isUnlocked ? 'unlocked' : 'locked'}" 
               data-badge-id="${badge.id}"
               ${isUnlocked ? 'data-unlocked="true"' : ''}>
            <div class="badge-icon">${badge.icon}</div>
            <div class="badge-name">${badge.name}</div>
            <div class="badge-desc">${badge.desc}</div>
            ${unlockDate ? `<div class="badge-date">Earned ${unlockDate}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;

  // Click to replay unlock animation on earned badges
  view.querySelectorAll('.badge-card[data-unlocked="true"]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      const badgeId = card.dataset.badgeId;
      const badge = badges.find(b => b.id === badgeId);
      if (badge) showBadgeModal(badge);
    });
  });

  return view;
}
