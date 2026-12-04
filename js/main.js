// App entry: wires modules together and boots the router.
import { $, toast } from './core.js';
import { t, applyI18n, toggleLang } from './i18n.js';
import { startRouter, navigate, back, refresh, currentRoute } from './router.js';
import { setupAuth, loadSession, logout, handleSessionExpired } from './auth.js';
import { setupStudent, rerenderStudentViews } from './student.js';
import { setupProvider, rerenderProviderViews, retitleOnboard } from './provider.js';
import { closeModal } from './core.js';

function onLanguageChange() {
  toggleLang();
  const { name } = currentRoute();
  if (name === 'explore' || name === 'home') refresh();
  else if (name === 'kitchen' || name === 'subs') rerenderStudentViews();
  else if (name === 'provider') rerenderProviderViews();
  else if (name === 'onboard') retitleOnboard();
  document.title = `${document.title.split(' · ')[0]} · TiffinFood`;
}

function setupGlobalActions() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    switch (el.dataset.action) {
      case 'toggle-lang': onLanguageChange(); break;
      case 'logout': logout(); break;
      case 'close-modal': closeModal(); break;
      case 'back': back(); break;
      default: break;
    }
  });

  $('#modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') closeModal();
  });

  // Broken image -> fall back to the default photo (error events don't bubble, so capture).
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && !img.dataset.fallback) {
      img.dataset.fallback = '1';
      img.src = 'assets/homestyle_tiffin.jpg';
    }
  }, true);

  document.addEventListener('tf:session-expired', handleSessionExpired);
  window.addEventListener('offline', () => toast(t('networkError'), 'error'));

}

async function boot() {
  applyI18n();
  setupAuth();
  setupStudent();
  setupProvider();
  setupGlobalActions();

  await loadSession();
  await startRouter();

  const splash = $('#splashScreen');
  if (splash) {
    splash.style.opacity = '0';
    setTimeout(() => splash.remove(), 300);
  }
}

boot();

export { navigate };
