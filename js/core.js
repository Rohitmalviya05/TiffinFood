// Shared helpers: state, escaping, API client, toast, modal.
import { t } from './i18n.js';

export const state = {
  user: null,
  demo: false,
};

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const SLOTS = ['breakfast', 'lunch', 'dinner'];

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape any untrusted value before putting it into an HTML string. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const todayName = () => DAYS[(new Date().getDay() + 6) % 7];
export const isoDate = (d = new Date()) => {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

/** Mirror of the server's pricing rule (the server is the source of truth). */
export function computePrice(base, meals, servedCount) {
  const total = servedCount * 7;
  let chosen = 0;
  Object.values(meals).forEach((d) => Object.values(d).forEach((v) => { if (v) chosen++; }));
  if (!total || !chosen) return { chosen, price: 0, saving: 0 };
  const price = Math.round((base * chosen) / total);
  return { chosen, price, saving: base - price };
}

export function servedSlots(mealsList) {
  const text = String(mealsList || '').toLowerCase();
  return SLOTS.filter((s) => text.includes(s));
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** JSON API client. Throws ApiError with a user-presentable message. */
export async function api(path, { method = 'GET', body, form } = {}) {
  const opts = { method, credentials: 'same-origin', headers: {} };
  if (form) {
    opts.body = form;
    opts.headers['X-Requested-With'] = 'XMLHttpRequest';
  } else if (body !== undefined || method !== 'GET') {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body ?? {});
  }

  let res;
  try {
    res = await fetch(`/api${path}`, opts);
  } catch {
    throw new ApiError(t('networkError'), 0);
  }

  let data = {};
  try { data = await res.json(); } catch { /* non-JSON error page */ }

  if (res.status === 401 && state.user) {
    document.dispatchEvent(new CustomEvent('tf:session-expired'));
  }
  if (!res.ok) throw new ApiError(data.message || t('genericError'), res.status);
  return data;
}

// ---------------------------------------------------------------- toast
let toastTimer;
export function toast(message, kind = 'ok') {
  const el = $('#toastNotification');
  if (!el) return;
  $('span', el).textContent = message;
  el.classList.toggle('error', kind === 'error');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ---------------------------------------------------------------- modal
let lastFocus = null;
let onEscape = null;

export function closeModal() {
  $('#modalOverlay').classList.remove('open');
  if (onEscape) document.removeEventListener('keydown', onEscape);
  onEscape = null;
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

/**
 * Open a modal. `onConfirm` may be async; return false to keep the modal open.
 * Body HTML must already be escaped by the caller.
 */
export function openModal({ title, body, confirmText, cancelText, danger = false, onConfirm }) {
  const overlay = $('#modalOverlay');
  lastFocus = document.activeElement;
  $('.modal-title', overlay).textContent = title;
  $('.modal-body', overlay).innerHTML = body;

  const footer = $('.modal-footer', overlay);
  footer.innerHTML = '';
  const cancel = document.createElement('button');
  cancel.className = 'btn-secondary';
  cancel.type = 'button';
  cancel.textContent = cancelText || t('close');
  cancel.addEventListener('click', closeModal);
  footer.appendChild(cancel);

  if (onConfirm) {
    const ok = document.createElement('button');
    ok.className = 'btn-primary' + (danger ? ' danger' : '');
    ok.type = 'button';
    ok.textContent = confirmText;
    ok.addEventListener('click', async () => {
      ok.disabled = true;
      try {
        const result = await onConfirm();
        if (result !== false) closeModal();
      } catch (e) {
        toast(e.message || t('genericError'), 'error');
      } finally {
        ok.disabled = false;
      }
    });
    footer.appendChild(ok);
  }

  overlay.classList.add('open');
  onEscape = (e) => { if (e.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', onEscape);
  const first = $('input, textarea, select', overlay) || footer.lastElementChild;
  first?.focus();
}

// ---------------------------------------------------------------- form helpers
export function clearErrors(form) {
  $$('.field-error', form).forEach((e) => { e.textContent = ''; });
  $$('.form-control.invalid', form).forEach((e) => e.classList.remove('invalid'));
  const top = $('.form-error', form);
  if (top) top.textContent = '';
}

export function setFieldError(form, id, message) {
  const slot = $(`[data-error-for="${id}"]`, form);
  if (slot) slot.textContent = message;
  const input = document.getElementById(id);
  if (input) input.classList.add('invalid');
}

export function setFormError(form, message) {
  const slot = $('.form-error', form);
  if (slot) slot.textContent = message;
}

/** Disable a form's submit button while `task` runs. */
export async function withLoading(form, task) {
  const btn = $('.submit-btn, button[type="submit"]', form);
  if (btn) { btn.disabled = true; btn.classList.add('loading'); }
  try {
    return await task();
  } finally {
    if (btn) { btn.disabled = false; btn.classList.remove('loading'); }
  }
}

export function validPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length === 10 || (digits.length >= 11 && digits.length <= 13);
}

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function whatsappLink(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function safeStore(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch { /* storage unavailable */ }
  return null;
}
