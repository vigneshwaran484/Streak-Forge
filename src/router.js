/* ═══════════════════════════════════════════════
   StreakForge — Hash-based SPA Router
   ═══════════════════════════════════════════════ */

const routes = {};
let currentRoute = null;

export function registerRoute(path, renderFn) {
  routes[path] = renderFn;
}

export function navigate(path) {
  window.location.hash = path;
}

export function getCurrentRoute() {
  return currentRoute;
}

export function initRouter(defaultRoute = 'home') {
  function handleRoute() {
    const hash = window.location.hash.slice(1) || defaultRoute;
    currentRoute = hash;

    const container = document.getElementById('view-container');
    const renderFn = routes[hash];

    if (renderFn) {
      container.innerHTML = '';
      const content = renderFn();
      if (typeof content === 'string') {
        container.innerHTML = content;
      } else if (content instanceof HTMLElement) {
        container.appendChild(content);
      }
      container.classList.remove('view-enter');
      // Force reflow to restart animation
      void container.offsetWidth;
      container.classList.add('view-enter');

      // Update navbar active state
      updateNavbar(hash);

      // Scroll to top
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function updateNavbar(activeRoute) {
  document.querySelectorAll('.nav-item').forEach(item => {
    const route = item.dataset.route;
    item.classList.toggle('active', route === activeRoute);
  });
}
