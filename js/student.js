// Home, explore, kitchen detail / plan builder, and the student's subscriptions.
import {
  state, api, $, $$, esc, toast, openModal, DAYS, SLOTS, todayName, isoDate,
  computePrice, servedSlots, whatsappLink, safeStore,
} from './core.js';
import { t } from './i18n.js';
import { register, navigate, back, loginUrl, currentRoute } from './router.js';

const FALLBACK_IMG = 'assets/homestyle_tiffin.jpg';

const prefLabel = (p) => (p === 'veg' ? t('vegOnly') : p === 'nonveg' ? t('nonVeg') : t('prefBoth'));
const slotLabel = (s) => t('slot' + s[0].toUpperCase() + s.slice(1));
const dayLabel = (d) => t('d_' + d);

// ================================================================ HOME
async function renderHome() {
  const banner = $('#specialsBanner');
  banner.hidden = true;
  try {
    const services = await api('/services');
    const day = todayName();
    for (const s of services) {
      const menu = s.weekly_menu?.[day] || {};
      const meal = menu.lunch?.title || menu.dinner?.title;
      if (meal) {
        $('#dynamicSpecialsText').innerHTML = t('todaySpecial', { meal: `<strong>${esc(meal)}</strong>`, kitchen: esc(s.name) });
        banner.hidden = false;
        break;
      }
    }
  } catch { /* the banner is optional */ }
}

// ================================================================ EXPLORE
let exploreToken = 0;
let searchTimer;

function readFilters() {
  return {
    q: $('#searchQueryMess').value.trim(),
    city: $('#searchCityFilters').value,
    sort: $('#sortSelect').value,
    max: $('#prefPriceRange').value,
    pref: $('input[name="prefGroup"]:checked')?.value || '',
    meals: $$('input[name="mealGroup"]:checked').map((c) => c.value),
  };
}

function writeFilters(q = {}) {
  $('#searchQueryMess').value = q.q || '';
  $('#searchCityFilters').value = q.city || '';
  $('#sortSelect').value = q.sort || 'rating';
  $('#prefPriceRange').value = q.max || '5000';
  $('#priceRangeValue').textContent = $('#prefPriceRange').value;
  const pref = $(`input[name="prefGroup"][value="${q.pref === 'veg' || q.pref === 'nonveg' ? q.pref : ''}"]`);
  if (pref) pref.checked = true;
  const meals = (q.meals || '').split(',');
  $$('input[name="mealGroup"]').forEach((c) => { c.checked = meals.includes(c.value); });
}

function filtersToQuery(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.city) p.set('city', f.city);
  if (f.sort && f.sort !== 'rating') p.set('sort', f.sort);
  if (f.max && f.max !== '5000') p.set('max', f.max);
  if (f.pref) p.set('pref', f.pref);
  if (f.meals.length) p.set('meals', f.meals.join(','));
  return p.toString();
}

function skeletons() {
  const card = '<div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-line w-80"></div><div class="skeleton skeleton-line w-60"></div><div class="skeleton skeleton-line w-40"></div></div></div>';
  return card + card;
}

async function loadKitchens() {
  const token = ++exploreToken;
  const f = readFilters();
  const qs = filtersToQuery(f);
  history.replaceState(null, '', '#/explore' + (qs ? `?${qs}` : ''));
  $('#filterToggleBtn').classList.toggle('has-filters', !!(f.city || f.pref || f.meals.length || f.max !== '5000'));

  const params = new URLSearchParams();
  if (f.q) params.set('search', f.q);
  if (f.city) params.set('locality', f.city);
  params.set('max_price', f.max);
  if (f.pref) params.set('preference', f.pref);
  f.meals.forEach((m) => params.append('meal_pref', m));
  params.set('sort', f.sort);

  const grid = $('#exploreGrid');
  grid.innerHTML = skeletons();
  try {
    const services = await api(`/services?${params}`);
    if (token !== exploreToken) return;
    $('#resultsCountDisplay').textContent = t(services.length === 1 ? 'foundOne' : 'foundMany', { n: services.length });
    if (!services.length) {
      grid.innerHTML = `<div class="empty-state glass-panel"><div class="empty-state-icon">🍽️</div><h3>${esc(t('noKitchens'))}</h3><button class="btn-secondary" data-action="reset-filters">${esc(t('resetAll'))}</button></div>`;
      return;
    }
    grid.innerHTML = services.map(cardHtml).join('');
  } catch (e) {
    if (token !== exploreToken) return;
    $('#resultsCountDisplay').textContent = '';
    grid.innerHTML = `<div class="empty-state glass-panel"><div class="empty-state-icon">⚠️</div><h3>${esc(e.message)}</h3><button class="btn-secondary" data-action="retry-explore">${esc(t('retry'))}</button></div>`;
  }
}

function cardHtml(s) {
  const desc = s.description.length > 85 ? `${s.description.slice(0, 85)}…` : s.description;
  const tags = s.meals_list.split(',').map((m) => `<span class="tiffin-tag">${esc(slotLabel(m.trim().toLowerCase()))}</span>`).join('');
  return `
    <a class="tiffin-card" href="#/kitchen/${s.id}">
      <div class="tiffin-img-container">
        <img src="${esc(s.image || FALLBACK_IMG)}" alt="" class="tiffin-image" loading="lazy">
        <span class="tiffin-pref-badge pref-${esc(s.preference)}">${esc(prefLabel(s.preference))}</span>
        <div class="tiffin-rating-badge">★ ${esc(s.rating)}</div>
        <div class="tiffin-img-overlay"></div>
      </div>
      <div class="tiffin-info">
        <h3 class="tiffin-name">${esc(s.name)}</h3>
        <span class="tiffin-locality"><i class="fa-solid fa-location-dot"></i> ${esc(s.locality)}</span>
        <p class="tiffin-desc">${esc(desc)}</p>
        <div class="tiffin-tags">${tags}</div>
        <div class="tiffin-meta">
          <div class="tiffin-price">₹${esc(s.price)}<small>/${esc(t('perMonth'))}</small></div>
          <span class="btn-primary card-cta">${esc(t('customizePlan'))} <i class="fa-solid fa-arrow-right"></i></span>
        </div>
      </div>
    </a>`;
}

function setupExplore() {
  register('explore', (_, query) => {
    writeFilters(query);
    return loadKitchens();
  });

  $('#searchQueryMess').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadKitchens, 250);
  });
  ['searchCityFilters', 'sortSelect'].forEach((id) => $(`#${id}`).addEventListener('change', loadKitchens));
  $$('input[name="prefGroup"], input[name="mealGroup"]').forEach((c) => c.addEventListener('change', loadKitchens));
  $('#prefPriceRange').addEventListener('input', (e) => {
    $('#priceRangeValue').textContent = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadKitchens, 200);
  });
  $('#clearFiltersBtn').addEventListener('click', resetFilters);
  $('#filterToggleBtn').addEventListener('click', (e) => {
    const open = $('#filterSidebarPanel').classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });

  $('#heroSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if ($('#searchCity').value) p.set('city', $('#searchCity').value);
    if ($('#searchQuery').value.trim()) p.set('q', $('#searchQuery').value.trim());
    navigate('/explore' + (p.toString() ? `?${p}` : ''));
  });
}

function resetFilters() {
  writeFilters({});
  loadKitchens();
}

// ================================================================ KITCHEN DETAIL
let kitchen = null;
let served = [];
let selected = {};

async function renderKitchen([id]) {
  kitchen = null;
  $('#weeklyMenuCustomizerContainer').innerHTML = '<div class="skeleton skeleton-line w-80"></div>';
  try {
    kitchen = await api(`/services/${id}`);
  } catch (e) {
    toast(e.status === 404 ? t('kitchenNotFound') : e.message, 'error');
    return navigate('/explore', { replace: true });
  }

  served = servedSlots(kitchen.meals_list);
  selected = {};
  DAYS.forEach((d) => { selected[d] = Object.fromEntries(served.map((s) => [s, true])); });

  $('#galleryMain').src = kitchen.image || FALLBACK_IMG;
  $('#detailName').textContent = kitchen.name;
  $('#detailLocality').innerHTML = `<i class="fa-solid fa-location-dot"></i> ${esc(kitchen.locality)}`;
  $('#detailRating').textContent = `★ ${kitchen.rating}`;
  $('#detailDesc').textContent = kitchen.description || '';
  const badge = $('#detailPrefBadge');
  badge.textContent = prefLabel(kitchen.preference);
  badge.className = `badge-tag pref-${kitchen.preference}`;
  $('#summaryBasePrice').textContent = kitchen.price;

  const wa = $('#contactWhatsappBtn');
  wa.hidden = !kitchen.phone;
  if (kitchen.phone) wa.href = whatsappLink(kitchen.phone, t('waGreeting', { kitchen: kitchen.name }));

  renderCustomizer();
  updateSummary();
  updateSubscribeButton();
}

function renderCustomizer() {
  const tabs = DAYS.map((d, i) => `<button type="button" class="menu-tab ${i === 0 ? 'active' : ''}" data-day="${d}">${esc(t('ds_' + d))}</button>`).join('');
  const panels = DAYS.map((d, i) => {
    const menu = kitchen.weekly_menu?.[d] || {};
    const slots = served.map((slot) => {
      const meal = menu[slot] || {};
      const icon = slot === 'breakfast' ? 'fa-mug-hot' : slot === 'lunch' ? 'fa-utensils' : 'fa-moon';
      const on = selected[d][slot];
      return `
        <button type="button" class="meal-slot ${on ? 'checked' : ''}" data-day="${d}" data-slot="${slot}" aria-pressed="${on}">
          <div class="meal-slot-icon"><i class="fa-solid ${icon}"></i></div>
          <div class="meal-slot-info">
            <div class="meal-slot-head">
              <span class="meal-slot-tag slot-tag-${slot === 'breakfast' ? 'bf' : slot}">${esc(slotLabel(slot))}</span>
              ${meal.calories ? `<span class="meal-kcal"><i class="fa-solid fa-fire"></i> ${esc(meal.calories)} kcal</span>` : ''}
            </div>
            <h4 class="meal-slot-title">${esc(meal.title || t('menuNotSet'))}</h4>
            ${meal.desc ? `<p class="meal-slot-desc">${esc(meal.desc)}</p>` : ''}
          </div>
          <div class="meal-checkbox-wrapper"><div class="meal-checkbox-box"></div></div>
        </button>`;
    }).join('');
    return `<div class="customizer-day-panel ${i === 0 ? 'active' : ''}" data-panel="${d}">${slots}</div>`;
  }).join('');
  $('#weeklyMenuCustomizerContainer').innerHTML = `<div class="menu-tabs" role="tablist">${tabs}</div>${panels}`;
}

function updateSummary() {
  const { chosen, price, saving } = computePrice(kitchen.price, selected, served.length);
  $('#summaryMealCount').textContent = `${chosen} / ${served.length * 7}`;
  $('#summaryDeductionsPrice').textContent = saving;
  $('#summaryTotalPrice').textContent = price;
}

function updateSubscribeButton() {
  const btn = $('#confirmSubscriptionBtn');
  const label = $('#subscribeBtnLabel');
  const u = state.user;
  btn.disabled = false;
  if (!u) label.textContent = t('loginToSubscribe');
  else if (u.role !== 'student') { label.textContent = t('studentsOnly'); btn.disabled = true; }
  else label.textContent = t('confirmSubscribe');
}

function setupDetail() {
  register('kitchen', renderKitchen);

  $('#weeklyMenuCustomizerContainer').addEventListener('click', (e) => {
    const tab = e.target.closest('.menu-tab');
    if (tab) {
      $$('.menu-tab').forEach((x) => x.classList.toggle('active', x === tab));
      $$('.customizer-day-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.day));
      return;
    }
    const slot = e.target.closest('.meal-slot');
    if (slot) {
      const { day, slot: s } = slot.dataset;
      selected[day][s] = !selected[day][s];
      slot.classList.toggle('checked', selected[day][s]);
      slot.setAttribute('aria-pressed', String(selected[day][s]));
      updateSummary();
    }
  });

  $('#confirmSubscriptionBtn').addEventListener('click', () => {
    if (!state.user) return navigate(loginUrl(`/kitchen/${kitchen.id}`));
    if (!kitchen) return;
    const { chosen, price } = computePrice(kitchen.price, selected, served.length);
    if (!chosen) return toast(t('selectOneMeal'), 'error');

    const min = isoDate();
    const max = isoDate(new Date(Date.now() + 60 * 864e5));
    openModal({
      title: t('verifySubscription'),
      confirmText: t('placeSubscription'),
      cancelText: t('cancel'),
      body: `
        <div class="modal-summary">
          <div><strong>${esc(kitchen.name)}</strong></div>
          <div>${esc(t('monthlyCost'))}: <strong>₹${esc(price)}</strong> · ${esc(t('mealsPerWeekN', { n: chosen }))}</div>
        </div>
        <div class="form-group">
          <label for="subStart">${esc(t('startDate'))}</label>
          <input type="date" id="subStart" class="form-control" value="${min}" min="${min}" max="${max}">
        </div>
        <div class="form-group">
          <label for="subAddress">${esc(t('deliveryAddress'))}</label>
          <textarea id="subAddress" class="form-control" rows="2" maxlength="250" placeholder="${esc(t('addressPlaceholder'))}">${esc(safeStore('tf_address') || '')}</textarea>
        </div>
        <p class="muted">${esc(t('payNote'))}</p>`,
      onConfirm: async () => {
        const address = $('#subAddress').value.trim();
        const start = $('#subStart').value;
        if (address.length < 5) { toast(t('errAddress'), 'error'); return false; }
        await api('/subscriptions', {
          method: 'POST',
          body: { service_id: kitchen.id, meals: selected, address, start_date: start },
        });
        safeStore('tf_address', address);
        toast(t('subscribed'));
        navigate('/subs');
      },
    });
  });
}

// ================================================================ MY SUBSCRIPTIONS
let subs = [];
let subsFilter = 'all';

async function renderSubs() {
  const list = $('#subsList');
  list.innerHTML = '<div class="skeleton skeleton-line w-80"></div>';
  try {
    subs = await api('/subscriptions');
  } catch (e) {
    list.innerHTML = `<div class="empty-state glass-panel"><div class="empty-state-icon">⚠️</div><h3>${esc(e.message)}</h3><button class="btn-secondary" data-action="retry-subs">${esc(t('retry'))}</button></div>`;
    return;
  }
  drawSubs();
}

function weeklyCount(meals) {
  return Object.values(meals).reduce((n, d) => n + Object.values(d).filter(Boolean).length, 0);
}

function drawSubs() {
  $$('#subsFilter .chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === subsFilter));
  const shown = subs.filter((s) => subsFilter === 'all' || s.status === subsFilter);
  const list = $('#subsList');

  if (!shown.length) {
    list.innerHTML = `<div class="empty-state glass-panel"><div class="empty-state-icon">🍱</div><h3>${esc(t(subs.length ? 'noSubsFilter' : 'noSubs'))}</h3>${subs.length ? '' : `<a class="btn-primary" href="#/explore">${esc(t('browseKitchens'))}</a>`}</div>`;
    return;
  }

  list.innerHTML = shown.map((s) => `
    <div class="glass-panel sub-card" data-id="${s.id}">
      <div class="sub-card-header">
        <div>
          <h3 class="sub-card-name"><a href="#/kitchen/${s.service_id}">${esc(s.kitchen_name)}</a></h3>
          <p class="sub-card-locality"><i class="fa-solid fa-location-dot"></i> ${esc(s.kitchen_locality)}</p>
        </div>
        <span class="sub-status-badge status-${esc(s.status)}">${esc(t('status_' + s.status))}</span>
      </div>
      <div class="sub-card-body">
        <div class="sub-card-meta"><i class="fa-solid fa-utensils"></i> ${esc(t('mealsPerWeekN', { n: weeklyCount(s.meals) }))}</div>
        <div class="sub-card-meta"><i class="fa-regular fa-calendar"></i> ${esc(t('startsOn'))} ${esc(s.start_date || '')}</div>
        <div class="sub-card-meta"><i class="fa-solid fa-house"></i> ${esc(s.address)}</div>
        <div class="sub-card-price">₹${esc(s.price)}<small>/${esc(t('perMonth'))}</small></div>
        ${s.status === 'cancelled' ? '' : `
        <div class="sub-card-actions">
          ${s.kitchen_phone ? `<a class="btn-secondary btn-whatsapp-sm" target="_blank" rel="noopener" href="${esc(whatsappLink(s.kitchen_phone, t('waGreeting', { kitchen: s.kitchen_name })))}"><i class="fa-brands fa-whatsapp"></i></a>` : ''}
          <button class="btn-secondary" data-action="edit-address" data-id="${s.id}"><i class="fa-solid fa-pencil"></i> ${esc(t('address'))}</button>
          ${s.status === 'active'
            ? `<button class="btn-secondary" data-action="pause-sub" data-id="${s.id}"><i class="fa-solid fa-pause"></i> ${esc(t('pause'))}</button>`
            : `<button class="btn-secondary" data-action="resume-sub" data-id="${s.id}"><i class="fa-solid fa-play"></i> ${esc(t('resume'))}</button>`}
          <button class="btn-secondary danger-text" data-action="cancel-sub" data-id="${s.id}">${esc(t('cancel'))}</button>
        </div>`}
      </div>
    </div>`).join('');
}

async function subAction(path, body, okMsg) {
  await api(`/subscriptions/${path}`, { method: 'POST', body });
  toast(okMsg);
  await renderSubs();
}

function editAddress(id) {
  const sub = subs.find((s) => s.id === id);
  if (!sub) return;
  openModal({
    title: t('updateAddress'),
    confirmText: t('save'),
    cancelText: t('cancel'),
    body: `<div class="form-group"><label for="newAddress">${esc(t('deliveryAddress'))}</label><textarea id="newAddress" class="form-control" rows="2" maxlength="250">${esc(sub.address)}</textarea></div>`,
    onConfirm: async () => {
      const address = $('#newAddress').value.trim();
      if (address.length < 5) { toast(t('errAddress'), 'error'); return false; }
      await subAction('update-address', { sub_id: id, address }, t('addressUpdated'));
      safeStore('tf_address', address);
    },
  });
}

function confirmCancel(id) {
  openModal({
    title: t('cancelTitle'),
    confirmText: t('yesCancel'),
    cancelText: t('keepPlan'),
    danger: true,
    body: `<p>${esc(t('cancelBody'))}</p>`,
    onConfirm: () => subAction('cancel', { sub_id: id }, t('subCancelled')),
  });
}

function setupSubs() {
  register('subs', () => { subsFilter = 'all'; return renderSubs(); });
  $('#subsFilter').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    subsFilter = chip.dataset.filter;
    drawSubs();
  });
}

// ================================================================ shared click delegation
export function setupStudent() {
  register('home', renderHome);
  setupExplore();
  setupDetail();
  setupSubs();

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const id = Number(el.dataset.id);
    try {
      switch (el.dataset.action) {
        case 'reset-filters': resetFilters(); break;
        case 'retry-explore': loadKitchens(); break;
        case 'retry-subs': renderSubs(); break;
        case 'edit-address': editAddress(id); break;
        case 'confirm-cancel':
        case 'cancel-sub': confirmCancel(id); break;
        case 'pause-sub': await subAction('pause', { sub_id: id }, t('subPaused')); break;
        case 'resume-sub': await subAction('resume', { sub_id: id }, t('subResumed')); break;
        default: break;
      }
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Refresh the subscribe button label when the signed-in user changes.
  document.addEventListener('tf:user-changed', () => {
    if (currentRoute().name === 'kitchen' && kitchen) updateSubscribeButton();
  });
}

export function rerenderStudentViews() {
  const { name } = currentRoute();
  if (name === 'kitchen' && kitchen) { renderCustomizer(); updateSummary(); updateSubscribeButton(); }
  if (name === 'subs') drawSubs();
}
