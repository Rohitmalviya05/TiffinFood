// Hash router with role-based guards and "return to" support.
import { state, $, $$ } from './core.js';
import { t } from './i18n.js';

const handlers = {};
let current = { name: null, params: {}, query: {} };

// name -> [regex, view element id, nav item to highlight, title key]
const ROUTES = [
  ['home',      /^\/(home)?$/,                   'homeView',            'home',     'navHome'],
  ['login',     /^\/login$/,                     'authView',            'login',    'login'],
  ['register',  /^\/register$/,                  'authView',            'login',    'createAccount'],
  ['explore',   /^\/explore$/,                   'exploreView',         'explore',  'navExplore'],
  ['kitchen',   /^\/kitchen\/(\d+)$/,            'detailView',          'explore',  'kitchenDetails'],
  ['subs',      /^\/subs$/,                      'subscriptionsView',   'subs',     'mySubscriptions'],
  ['onboard',   /^\/onboard$/,                   'providerOnboardView', 'provider', 'listYourKitchen'],
  ['provider',  /^\/provider(?:\/(\w+))?$/,      'providerView',        'provider', 'navDashboard'],
  ['profile',   /^\/profile$/,                   'profileView',         'profile',  'navProfile'],
];

export function register(name, handler) {
  handlers[name] = handler;
}

export const currentRoute = () => current;

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/home';
  const [path, qs = ''] = raw.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
}

export function homeFor(user) {
  if (!user) return '/home';
  return user.role === 'provider' ? '/provider' : '/explore';
}

export function loginUrl(next) {
  return next ? `/login?next=${encodeURIComponent(next)}` : '/login';
}

/** Only allow same-app paths as post-login targets. */
export function safeNext(next) {
  return typeof next === 'string' && /^\/[a-z]/.test(next) && !next.startsWith('//') ? next : null;
}

function guard(name, path) {
  const u = state.user;
  switch (name) {
    case 'login':
    case 'register':
      return u ? homeFor(u) : null;
    case 'subs':
      if (!u) return loginUrl(path);
      return u.role === 'student' ? null : '/provider';
    case 'provider':
    case 'onboard':
      if (!u) return loginUrl(path);
      return u.role === 'provider' ? null : '/explore';
    case 'profile':
      return u ? null : loginUrl(path);
    default:
      return null;
  }
}

export function navigate(path, { replace = false } = {}) {
  const target = `#${path}`;
  if (replace) location.replace(target);
  else if (location.hash !== target) location.hash = target;
  else resolve();
}

export function back(fallback = '/explore') {
  if (history.length > 1) history.back();
  else navigate(fallback);
}

export async function resolve() {
  const { path, query } = parseHash();
  const hit = ROUTES.find(([, re]) => re.test(path));
  if (!hit) return navigate('/home', { replace: true });

  const [name, re, viewId, navKey, titleKey] = hit;
  const params = path.match(re).slice(1);

  const redirect = guard(name, path);
  if (redirect) return navigate(redirect, { replace: true });

  current = { name, params, query };

  $$('.app-view').forEach((v) => v.classList.toggle('active', v.id === viewId));
  $$('.bottom-nav-item').forEach((n) => n.classList.toggle('active', n.dataset.view === navKey));
  document.title = `${t(titleKey)} · TiffinFood`;
  window.scrollTo({ top: 0 });

  try {
    await handlers[name]?.(params, query);
  } catch (e) {
    console.error(`View "${name}" failed`, e);
  }
}

export function startRouter() {
  window.addEventListener('hashchange', resolve);
  return resolve();
}

export const refresh = () => resolve();
