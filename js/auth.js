// Login / register screens, session handling and the profile page.
import {
  state, api, $, $$, toast, clearErrors, setFieldError, setFormError, withLoading,
  validPhone, EMAIL_RE, ApiError,
} from './core.js';
import { t } from './i18n.js';
import { navigate, homeFor, safeNext, register, loginUrl, currentRoute } from './router.js';

let selectedRole = 'student';

/** Reflect the signed-in user in the body classes and header. */
export function applyUser(user) {
  state.user = user;
  const body = document.body;
  body.classList.toggle('logged-in', !!user);
  body.classList.toggle('logged-out', !user);
  body.classList.toggle('student-only-active', user?.role === 'student');
  body.classList.toggle('provider-only-active', user?.role === 'provider');
  $('#navUserLabel').textContent = user ? user.email.split('@')[0] : '';
  document.dispatchEvent(new CustomEvent('tf:user-changed'));
  const cta = $('#providerCta');
  if (cta) {
    cta.hidden = user?.role === 'student';
    cta.setAttribute('href', user?.role === 'provider' ? '#/provider' : '#/register?role=provider');
  }
}

export async function loadSession() {
  try {
    const cfg = await api('/config');
    state.demo = !!cfg.demo;
    const me = await api('/auth/me');
    applyUser(me.user || null);
  } catch {
    applyUser(null);
  }
  $('#demoHint').hidden = !state.demo;
}

export async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch { /* already logged out */ }
  applyUser(null);
  toast(t('loggedOut'));
  navigate('/home');
}

function setRole(role) {
  selectedRole = role;
  $$('.role-btn').forEach((b) => {
    const on = b.dataset.role === role;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  $('#phoneHint').textContent = role === 'provider' ? t('required') : t('optional');
}

function showAuthTab(tab, query) {
  const login = tab === 'login';
  $('#loginFormContainer').hidden = !login;
  $('#registerFormContainer').hidden = login;
  $('#tabLogin').classList.toggle('active', login);
  $('#tabRegister').classList.toggle('active', !login);
  $('#tabLogin').setAttribute('aria-selected', String(login));
  $('#tabRegister').setAttribute('aria-selected', String(!login));
  if (!login) setRole(query?.role === 'provider' ? 'provider' : selectedRole);
  clearErrors($('#loginForm'));
  clearErrors($('#registerForm'));
  (login ? $('#loginEmail') : $('#registerEmail')).focus({ preventScroll: true });
}

function afterAuth(user, nextParam) {
  applyUser(user);
  const next = safeNext(nextParam);
  if (user.role === 'provider') navigate(next?.startsWith('/provider') || next === '/onboard' ? next : homeFor(user), { replace: true });
  else navigate(next && next !== '/login' ? next : homeFor(user), { replace: true });
}

function strengthScore(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10 && /[a-z]/i.test(pw) && /\d/.test(pw)) score++;
  if (pw.length >= 12 && /[^a-z0-9]/i.test(pw)) score++;
  return score;
}

export function setupAuth() {
  register('login', (_, q) => { showAuthTab('login', q); });
  register('register', (_, q) => { showAuthTab('register', q); });

  $('#tabLogin').addEventListener('click', () => navigate('/login' + nextSuffix()));
  $('#tabRegister').addEventListener('click', () => navigate('/register' + nextSuffix()));
  $$('.role-btn').forEach((b) => b.addEventListener('click', () => setRole(b.dataset.role)));

  $('#registerPassword').addEventListener('input', (e) => {
    const score = strengthScore(e.target.value);
    $$('#pwStrength span').forEach((s, i) => s.classList.toggle('on', i < score));
  });

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const email = $('#loginEmail').value.trim();
    const password = $('#loginPassword').value;

    let ok = true;
    if (!EMAIL_RE.test(email)) { setFieldError(form, 'loginEmail', t('errEmail')); ok = false; }
    if (!password) { setFieldError(form, 'loginPassword', t('errPasswordRequired')); ok = false; }
    if (!ok) return;

    await withLoading(form, async () => {
      try {
        const data = await api('/auth/login', { method: 'POST', body: { email, password } });
        $('#loginPassword').value = '';
        toast(t('welcomeBack'));
        afterAuth(data.user, currentRoute().query.next);
      } catch (err) {
        setFormError(form, err.message);
      }
    });
  });

  $('#registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const email = $('#registerEmail').value.trim();
    const phone = $('#registerPhone').value.trim();
    const password = $('#registerPassword').value;

    let ok = true;
    if (!EMAIL_RE.test(email)) { setFieldError(form, 'registerEmail', t('errEmail')); ok = false; }
    if ((selectedRole === 'provider' || phone) && !validPhone(phone)) {
      setFieldError(form, 'registerPhone', t('errPhone')); ok = false;
    }
    if (password.length < 6) { setFieldError(form, 'registerPassword', t('errPasswordShort')); ok = false; }
    if (!ok) return;

    await withLoading(form, async () => {
      try {
        const data = await api('/auth/register', {
          method: 'POST', body: { email, password, role: selectedRole, phone },
        });
        $('#registerPassword').value = '';
        toast(t('accountCreated'));
        applyUser(data.user);
        navigate(data.user.role === 'provider' ? '/onboard' : (safeNext(currentRoute().query.next) || '/explore'), { replace: true });
      } catch (err) {
        setFormError(form, err.message);
      }
    });
  });

  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-action="toggle-password"]');
    if (!toggle) return;
    const input = document.getElementById(toggle.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-label', show ? t('hidePassword') : t('showPassword'));
    toggle.firstElementChild.className = show ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });

  setupProfile();
}

function nextSuffix() {
  const next = safeNext(currentRoute().query.next);
  return next ? `?next=${encodeURIComponent(next)}` : '';
}

// ---------------------------------------------------------------- profile
function setupProfile() {
  register('profile', () => {
    const u = state.user;
    $('#profileEmail').textContent = u.email;
    $('#profileAvatar').textContent = u.email[0].toUpperCase();
    $('#profileRole').textContent = u.role === 'provider' ? t('roleProvider') : t('roleStudent');
    $('#profilePhone').value = u.phone || '';
    clearErrors($('#phoneForm'));
  });

  $('#phoneForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const phone = $('#profilePhone').value.trim();
    if (!validPhone(phone)) return setFieldError(form, 'profilePhone', t('errPhone'));
    await withLoading(form, async () => {
      try {
        const data = await api('/auth/phone', { method: 'POST', body: { phone } });
        state.user.phone = data.phone;
        toast(t('saved'));
      } catch (err) {
        setFieldError(form, 'profilePhone', err.message);
      }
    });
  });

  $('#passwordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const current = $('#pwCurrent').value;
    const next = $('#pwNew').value;
    if (next.length < 6) return setFieldError(form, 'pwNew', t('errPasswordShort'));
    await withLoading(form, async () => {
      try {
        await api('/auth/change-password', { method: 'POST', body: { current, new: next } });
        form.reset();
        toast(t('passwordUpdated'));
      } catch (err) {
        setFieldError(form, 'pwNew', err.message);
      }
    });
  });
}

/** Called when any request reports the session is gone. */
export function handleSessionExpired() {
  if (!state.user) return;
  applyUser(null);
  toast(t('sessionExpired'), 'error');
  const { name } = currentRoute();
  if (['subs', 'provider', 'onboard', 'profile'].includes(name)) {
    navigate(loginUrl(location.hash.replace(/^#/, '').split('?')[0]), { replace: true });
  }
}

export { ApiError };
