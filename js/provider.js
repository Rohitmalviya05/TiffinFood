// Kitchen setup/edit and the provider dashboard (overview, today, menu, students).
import {
  state, api, $, $$, esc, toast, openModal, clearErrors, setFieldError, setFormError,
  withLoading, validPhone, DAYS, SLOTS, servedSlots, todayName, whatsappLink,
} from './core.js';
import { t } from './i18n.js';
import { register, navigate, currentRoute } from './router.js';

let kitchen = null;
let subs = [];
let chart = null;
let imageUrl = 'assets/homestyle_tiffin.jpg';

const slotLabel = (s) => t('slot' + s[0].toUpperCase() + s.slice(1));
const dayLabel = (d) => t('d_' + d);

async function fetchKitchen() {
  const data = await api('/me/kitchen');
  kitchen = data.kitchen;
  return kitchen;
}

// ================================================================ ONBOARD / EDIT
export function retitleOnboard() {
  const editing = !!kitchen;
  $('#onboardTitle').textContent = t(editing ? 'editKitchen' : 'listYourKitchen');
  $('#onboardSubtitle').textContent = editing ? '' : t('onboardIntro', { email: state.user.email });
  $('#onboardSubmitLabel').textContent = t(editing ? 'saveChanges' : 'publishKitchen');
}

async function renderOnboard() {
  const form = $('#onboardForm');
  clearErrors(form);
  try { await fetchKitchen(); } catch (e) { toast(e.message, 'error'); }

  const editing = !!kitchen;
  retitleOnboard();

  const k = kitchen || {};
  imageUrl = k.image || 'assets/homestyle_tiffin.jpg';
  $('#obImagePreview').src = imageUrl;
  $('#obKitchenName').value = k.name || '';
  $('#obLocality').value = k.locality || '';
  $('#obPrice').value = k.price || '';
  $('#obPhone').value = k.phone || state.user.phone || '';
  $('#obPrefSelect').value = k.preference || 'both';
  $('#obDesc').value = k.description || '';
  const slots = editing ? servedSlots(k.meals_list) : SLOTS;
  $('#obMealBf').checked = slots.includes('breakfast');
  $('#obMealLunch').checked = slots.includes('lunch');
  $('#obMealDinner').checked = slots.includes('dinner');
}

function setupOnboard() {
  register('onboard', renderOnboard);

  $('#obImageFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    const form = $('#onboardForm');
    setFieldError(form, 'obImageFile', '');
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return setFieldError(form, 'obImageFile', t('errImageSize'));
    const fd = new FormData();
    fd.append('file', file);
    try {
      const data = await api('/upload', { method: 'POST', form: fd });
      imageUrl = data.url;
      $('#obImagePreview').src = imageUrl;
    } catch (err) {
      setFieldError(form, 'obImageFile', err.message);
    }
    e.target.value = '';
  });

  $('#onboardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearErrors(form);
    const name = $('#obKitchenName').value.trim();
    const locality = $('#obLocality').value.trim();
    const price = Number($('#obPrice').value);
    const phone = $('#obPhone').value.trim();
    const description = $('#obDesc').value.trim();
    const meals = [];
    if ($('#obMealBf').checked) meals.push('Breakfast');
    if ($('#obMealLunch').checked) meals.push('Lunch');
    if ($('#obMealDinner').checked) meals.push('Dinner');

    let ok = true;
    if (!name) { setFieldError(form, 'obKitchenName', t('errRequired')); ok = false; }
    if (!locality) { setFieldError(form, 'obLocality', t('errRequired')); ok = false; }
    if (!(price >= 500 && price <= 20000)) { setFieldError(form, 'obPrice', t('errPrice')); ok = false; }
    if (!validPhone(phone)) { setFieldError(form, 'obPhone', t('errPhone')); ok = false; }
    if (!meals.length) { setFieldError(form, 'obMeals', t('errMeals')); ok = false; }
    if (!ok) return;

    await withLoading(form, async () => {
      try {
        await api(kitchen ? '/kitchen' : '/onboard', {
          method: kitchen ? 'PUT' : 'POST',
          body: {
            name, locality, price, phone, description, image: imageUrl,
            preference: $('#obPrefSelect').value, meals_list: meals.join(', '),
          },
        });
        toast(t(kitchen ? 'saved' : 'kitchenPublished'));
        state.user.phone = phone;
        navigate('/provider');
      } catch (err) {
        setFormError(form, err.message);
      }
    });
  });
}

// ================================================================ DASHBOARD
async function renderDashboard([section = 'overview']) {
  if (!['overview', 'today', 'menu', 'students'].includes(section)) section = 'overview';
  try {
    await fetchKitchen();
  } catch (e) {
    return toast(e.message, 'error');
  }
  if (!kitchen) return navigate('/onboard', { replace: true });

  $$('.provider-nav-item').forEach((n) => n.classList.toggle('active', n.dataset.section === section));
  $$('.provider-dashboard-section').forEach((s) => s.classList.toggle('active', s.id === `provider-${section}`));

  $('#providerKitchenImg').src = kitchen.image;
  $('#providerKitchenName').textContent = kitchen.name;
  $('#providerKitchenAddress').innerHTML = `<i class="fa-solid fa-location-dot"></i> ${esc(kitchen.locality)}`;
  $('#kitchenOpenToggle').checked = kitchen.is_open;
  $('#kitchenOpenLabel').textContent = t(kitchen.is_open ? 'open' : 'closed');
  $('#phoneNotice').hidden = !!kitchen.phone;

  fillMenuSelects();
  const loaders = { overview: loadOverview, today: loadToday, menu: drawMenu, students: loadStudents };
  await loaders[section]();
}

async function loadOverview() {
  try {
    const [stats, today] = await Promise.all([api('/provider/stats'), api('/provider/deliveries')]);
    $('#statMonthlySubscribers').textContent = stats.subscribers;
    $('#statMonthlyRevenue').textContent = `₹${stats.monthly_revenue}`;
    $('#statDailyMealsCount').textContent = today.total;
    drawChart(stats.labels, stats.revenue);
  } catch (e) {
    toast(e.message, 'error');
  }
}

function drawChart(labels, data) {
  const canvas = $('#revenueChart');
  if (!window.Chart || !canvas) return;
  if (chart) { chart.destroy(); chart = null; }
  const empty = data.every((v) => !v);
  canvas.hidden = empty;
  $('#chartEmpty').hidden = !empty;
  if (empty) return;
  const css = getComputedStyle(document.documentElement);
  const primary = css.getPropertyValue('--primary').trim() || '#22C55E';
  const muted = css.getPropertyValue('--text-light').trim() || '#638E74';
  chart = new window.Chart(canvas, {
    type: 'bar',
    data: { labels, datasets: [{ data, backgroundColor: `${primary}55`, borderColor: primary, borderWidth: 2, borderRadius: 6, borderSkipped: false }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `₹${c.parsed.y}` } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: muted, font: { size: 10 } } },
        y: { beginAtZero: true, grid: { color: 'rgba(5,46,22,0.06)' }, ticks: { precision: 0, color: muted, font: { size: 10 }, callback: (v) => `₹${v}` } },
      },
    },
  });
}

// ---------------------------------------------------------------- today
async function loadToday() {
  const list = $('#todayList');
  list.innerHTML = '<div class="skeleton skeleton-line w-80"></div>';
  try {
    const data = await api('/provider/deliveries');
    $('#todayTitle').textContent = `${dayLabel(data.day)} · ${t('mealsToDeliver', { n: data.total })}`;
    if (!data.total) {
      list.innerHTML = `<p class="muted center">${esc(t('noDeliveries'))}</p>`;
      return;
    }
    list.innerHTML = SLOTS.filter((s) => data.slots[s].length).map((slot) => `
      <div class="today-slot">
        <h5>${esc(slotLabel(slot))} <span class="badge-tag">${data.slots[slot].length}</span></h5>
        ${data.slots[slot].map((d) => `
          <div class="today-row">
            <div class="today-info"><strong class="break">${esc(d.email)}</strong><span class="break">${esc(d.address)}</span></div>
            ${d.phone ? `<a class="btn-secondary btn-whatsapp-sm" target="_blank" rel="noopener" href="${esc(whatsappLink(d.phone, ''))}" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>` : ''}
          </div>`).join('')}
      </div>`).join('');
  } catch (e) {
    list.innerHTML = `<p class="muted center">${esc(e.message)}</p>`;
  }
}

// ---------------------------------------------------------------- menu
function fillMenuSelects() {
  const day = $('#menuDaySelect');
  const slot = $('#menuSlotSelect');
  const keepDay = day.value;
  const keepSlot = slot.value;
  day.innerHTML = DAYS.map((d) => `<option value="${d}">${esc(dayLabel(d))}</option>`).join('');
  slot.innerHTML = servedSlots(kitchen.meals_list).map((s) => `<option value="${s}">${esc(slotLabel(s))}</option>`).join('');
  if (keepDay) day.value = keepDay;
  if (keepSlot) slot.value = keepSlot;
}

function drawMenu() {
  const rows = [];
  DAYS.forEach((day) => servedSlots(kitchen.meals_list).forEach((slot) => {
    const meal = kitchen.weekly_menu?.[day]?.[slot];
    if (meal?.title) rows.push({ day, slot, ...meal });
  }));
  const body = $('#providerMenuTableBody');
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="5" class="center muted">${esc(t('noMenu'))}</td></tr>`;
    return;
  }
  body.innerHTML = rows.map((r) => `
    <tr>
      <td><strong>${esc(dayLabel(r.day))}</strong></td>
      <td><span class="meal-time-badge ${esc(r.slot)}">${esc(slotLabel(r.slot))}</span></td>
      <td><strong>${esc(r.title)}</strong>${r.desc ? `<br><small class="muted">${esc(r.desc)}</small>` : ''}</td>
      <td>${esc(r.calories || '–')}</td>
      <td class="row-actions">
        <button class="btn-secondary icon-btn" data-action="edit-meal" data-day="${r.day}" data-slot="${r.slot}" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-secondary icon-btn danger-text" data-action="delete-meal" data-day="${r.day}" data-slot="${r.slot}" aria-label="Delete"><i class="fa-regular fa-trash-can"></i></button>
      </td>
    </tr>`).join('');
}

async function saveMenu(message) {
  await api('/services/menu', { method: 'POST', body: { weekly_menu: kitchen.weekly_menu } });
  toast(message);
  await fetchKitchen();
  drawMenu();
}

function loadMealIntoForm(day, slot) {
  const meal = kitchen.weekly_menu?.[day]?.[slot] || {};
  $('#menuItemTitle').value = meal.title || '';
  $('#menuItemDesc').value = meal.desc || '';
  $('#menuItemCalories').value = meal.calories || 450;
}

function setupMenu() {
  const form = $('#providerAddMealForm');
  $('#menuDaySelect').addEventListener('change', () => loadMealIntoForm($('#menuDaySelect').value, $('#menuSlotSelect').value));
  $('#menuSlotSelect').addEventListener('change', () => loadMealIntoForm($('#menuDaySelect').value, $('#menuSlotSelect').value));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const day = $('#menuDaySelect').value;
    const slot = $('#menuSlotSelect').value;
    const title = $('#menuItemTitle').value.trim();
    if (!title) { $('#menuItemTitle').focus(); return toast(t('errMealName'), 'error'); }
    kitchen.weekly_menu[day] = kitchen.weekly_menu[day] || {};
    kitchen.weekly_menu[day][slot] = {
      title,
      desc: $('#menuItemDesc').value.trim(),
      calories: Number($('#menuItemCalories').value) || 0,
    };
    await withLoading(form, async () => {
      try {
        await saveMenu(t('menuSaved'));
        $('#menuItemTitle').value = '';
        $('#menuItemDesc').value = '';
      } catch (err) { toast(err.message, 'error'); }
    });
  });

  $('#copyDayBtn').addEventListener('click', () => {
    const from = $('#menuDaySelect').value;
    openModal({
      title: t('copyDayTitle', { day: dayLabel(from) }),
      confirmText: t('copy'),
      cancelText: t('cancel'),
      body: `<div class="check-col">${DAYS.filter((d) => d !== from).map((d) => `<label class="filter-option"><input type="checkbox" name="copyTo" value="${d}"> ${esc(dayLabel(d))}</label>`).join('')}</div>`,
      onConfirm: async () => {
        const targets = $$('input[name="copyTo"]:checked').map((c) => c.value);
        if (!targets.length) { toast(t('pickDays'), 'error'); return false; }
        targets.forEach((d) => { kitchen.weekly_menu[d] = JSON.parse(JSON.stringify(kitchen.weekly_menu[from] || {})); });
        await saveMenu(t('menuSaved'));
      },
    });
  });
}

// ---------------------------------------------------------------- students
async function loadStudents() {
  const list = $('#providerSubscribersList');
  list.innerHTML = '<div class="skeleton skeleton-line w-80"></div>';
  try {
    subs = await api('/subscriptions');
  } catch (e) {
    list.innerHTML = `<p class="muted center">${esc(e.message)}</p>`;
    return;
  }
  drawStudents();
}

function mealSummary(meals) {
  const short = { breakfast: 'B', lunch: 'L', dinner: 'D' };
  return DAYS.map((d) => {
    const on = SLOTS.filter((s) => meals[d]?.[s]).map((s) => short[s]).join('');
    return on ? `${t('ds_' + d)} ${on}` : null;
  }).filter(Boolean).join(' · ');
}

function drawStudents() {
  const q = $('#studentSearch').value.trim().toLowerCase();
  const live = subs.filter((s) => s.status !== 'cancelled'
    && (!q || s.student_email.toLowerCase().includes(q) || s.address.toLowerCase().includes(q)));
  const list = $('#providerSubscribersList');
  $('#exportCsvBtn').hidden = !subs.length;

  if (!live.length) {
    list.innerHTML = `<p class="muted center">${esc(t(subs.length ? 'noMatches' : 'noStudents'))}</p>`;
    return;
  }
  list.innerHTML = live.map((s) => `
    <div class="subscriber-item">
      <div class="subscriber-avatar">${esc(s.student_email[0].toUpperCase())}</div>
      <div class="subscriber-info">
        <div class="subscriber-email">${esc(s.student_email)} ${s.status === 'paused' ? `<span class="sub-status-badge status-paused">${esc(t('status_paused'))}</span>` : ''}</div>
        <div class="subscriber-address">${esc(s.address)}</div>
        <div class="subscriber-meals">${esc(mealSummary(s.meals))}</div>
      </div>
      <div class="subscriber-side">
        <div class="subscriber-price">₹${esc(s.price)}</div>
        ${s.student_phone ? `<a class="btn-secondary btn-whatsapp-sm" target="_blank" rel="noopener" href="${esc(whatsappLink(s.student_phone, ''))}" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>` : ''}
      </div>
    </div>`).join('');
}

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formulas
  return `"${s.replace(/"/g, '""')}"`;
};

function exportCsv() {
  const header = ['Email', 'Phone', 'Address', 'Status', 'Start date', 'Meals/week', 'Price'];
  const lines = subs.map((s) => [
    s.student_email, s.student_phone || '', s.address, s.status, s.start_date || '',
    Object.values(s.meals).reduce((n, d) => n + Object.values(d).filter(Boolean).length, 0), s.price,
  ].map(csvCell).join(','));
  const blob = new Blob([[header.map(csvCell).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'tiffinfood-students.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

// ================================================================ wiring
export function setupProvider() {
  register('provider', renderDashboard);
  setupOnboard();
  setupMenu();

  $('#studentSearch').addEventListener('input', drawStudents);
  $('#exportCsvBtn').addEventListener('click', exportCsv);

  $('#kitchenOpenToggle').addEventListener('change', async (e) => {
    const box = e.currentTarget;
    try {
      const data = await api('/kitchen/open', { method: 'POST', body: { is_open: box.checked } });
      kitchen.is_open = data.is_open;
      $('#kitchenOpenLabel').textContent = t(data.is_open ? 'open' : 'closed');
      toast(t(data.is_open ? 'nowOpen' : 'nowClosed'));
    } catch (err) {
      box.checked = !box.checked;
      toast(err.message, 'error');
    }
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action="edit-meal"], [data-action="delete-meal"]');
    if (!el) return;
    const { day, slot } = el.dataset;
    if (el.dataset.action === 'edit-meal') {
      $('#menuDaySelect').value = day;
      $('#menuSlotSelect').value = slot;
      loadMealIntoForm(day, slot);
      $('#providerAddMealForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('#menuItemTitle').focus();
      return;
    }
    openModal({
      title: t('deleteMealTitle'),
      confirmText: t('delete'),
      cancelText: t('cancel'),
      danger: true,
      body: `<p>${esc(t('deleteMealBody', { day: dayLabel(day), slot: slotLabel(slot) }))}</p>`,
      onConfirm: async () => {
        kitchen.weekly_menu[day][slot] = {};
        await saveMenu(t('menuDeleted'));
      },
    });
  });
}

export function rerenderProviderViews() {
  const { name, params } = currentRoute();
  if (name === 'provider' && kitchen) renderDashboard(params);
}

export { todayName };
