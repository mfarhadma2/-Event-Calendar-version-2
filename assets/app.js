(() => {
  'use strict';

  const META = window.BETOPIA_META || {};
  const EVENTS = Array.isArray(window.BETOPIA_EVENTS) ? window.BETOPIA_EVENTS : [];
  const WATCHLIST = Array.isArray(window.BETOPIA_WATCHLIST) ? window.BETOPIA_WATCHLIST : [];

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const OPPORTUNITY_COLORS = {
    'Direct Software & Technology': '#0f7778',
    'Industry Buyer Opportunity': '#e07833',
    'Startup, Partner & Investor': '#7750b5',
    'Talent, Research & Developer Ecosystem': '#2c6fb7',
    'General Technology/Business Ecosystem': '#657879',
    'Awards & Brand Recognition': '#b38320'
  };

  const els = {
    totalMetric: document.getElementById('totalMetric'),
    priorityMetric: document.getElementById('priorityMetric'),
    bangladeshMetric: document.getElementById('bangladeshMetric'),
    watchlistMetric: document.getElementById('watchlistMetric'),
    watchlistCount: document.getElementById('watchlistCount'),
    searchInput: document.getElementById('searchInput'),
    priorityFilter: document.getElementById('priorityFilter'),
    opportunityFilter: document.getElementById('opportunityFilter'),
    countryFilter: document.getElementById('countryFilter'),
    modeFilter: document.getElementById('modeFilter'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    activeFilterChips: document.getElementById('activeFilterChips'),
    resultSummary: document.getElementById('resultSummary'),
    viewEyebrow: document.getElementById('viewEyebrow'),
    viewDescription: document.getElementById('viewDescription'),
    monthTitle: document.getElementById('monthTitle'),
    calendarViewBtn: document.getElementById('calendarViewBtn'),
    listViewBtn: document.getElementById('listViewBtn'),
    prevMonthBtn: document.getElementById('prevMonthBtn'),
    nextMonthBtn: document.getElementById('nextMonthBtn'),
    monthJump: document.getElementById('monthJump'),
    calendarView: document.getElementById('calendarView'),
    listView: document.getElementById('listView'),
    opportunityLegend: document.getElementById('opportunityLegend'),
    calendarGrid: document.getElementById('calendarGrid'),
    monthEventCount: document.getElementById('monthEventCount'),
    monthInsight: document.getElementById('monthInsight'),
    monthEventList: document.getElementById('monthEventList'),
    listUniqueCount: document.getElementById('listUniqueCount'),
    listAppearanceCount: document.getElementById('listAppearanceCount'),
    dateGroupedList: document.getElementById('dateGroupedList'),
    openWatchlistBtn: document.getElementById('openWatchlistBtn'),
    exportBtn: document.getElementById('exportBtn'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    dateModal: document.getElementById('dateModal'),
    dateModalTitle: document.getElementById('dateModalTitle'),
    dateModalSubtitle: document.getElementById('dateModalSubtitle'),
    dateModalBody: document.getElementById('dateModalBody'),
    detailModal: document.getElementById('detailModal'),
    detailBackBtn: document.getElementById('detailBackBtn'),
    detailBody: document.getElementById('detailBody'),
    watchlistModal: document.getElementById('watchlistModal'),
    watchlistSearch: document.getElementById('watchlistSearch'),
    watchlistResultCount: document.getElementById('watchlistResultCount'),
    watchlistBody: document.getElementById('watchlistBody'),
    toast: document.getElementById('toast'),
    developerCredit: document.getElementById('developerCredit'),
    developerCreditBtn: document.getElementById('developerCreditBtn'),
    developerCreditPanel: document.getElementById('developerCreditPanel')
  };

  const parseISO = (value) => {
    if (!value || typeof value !== 'string') return null;
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
  };

  const dateKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const addDays = (date, count) => {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + count);
    return copy;
  };

  const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1, 12);
  const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
  const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = (date) => `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;

  const minMonth = startOfMonth(parseISO(META.startDate || '2026-07-01'));
  const maxMonth = startOfMonth(parseISO(META.endDate || '2027-07-31'));

  const buildMonthList = () => {
    const result = [];
    let cursor = new Date(minMonth);
    while (cursor <= maxMonth) {
      result.push(new Date(cursor));
      cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1, 12);
    }
    return result;
  };

  const MONTHS = buildMonthList();

  const normalizedEvents = EVENTS.map((event) => ({
    ...event,
    _start: parseISO(event.startDate),
    _end: parseISO(event.endDate),
    _search: [
      event.event, event.opportunity, event.country, event.city, event.mode,
      event.focus, event.why, event.action, event.owner, event.status, event.fee,
      event.organizer, event.organizerWebsite, event.officialUrl, event.linkVerification
    ].join(' ').toLowerCase()
  }));

  const getSavedView = () => {
    try { return localStorage.getItem('betopia-event-view'); } catch (_) { return null; }
  };

  const state = {
    monthIndex: 0,
    view: getSavedView() === 'list' ? 'list' : 'calendar',
    search: '',
    priority: 'all',
    opportunity: 'all',
    country: 'all',
    mode: 'all',
    contextDate: null,
    returnToDate: false,
    lastFocus: null
  };

  const esc = (value) => String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || '').trim());

  const priorityClass = (priority) => {
    if (String(priority).startsWith('Priority 1')) return 'p1';
    if (String(priority).startsWith('Priority 2')) return 'p2';
    return 'p3';
  };

  const priorityShort = (priority) => {
    if (String(priority).startsWith('Priority 1')) return 'Priority 1 — High';
    if (String(priority).startsWith('Priority 2')) return 'Priority 2 — Medium';
    return 'Priority 3 — Conditional';
  };

  const priorityRank = (priority) => {
    if (String(priority).startsWith('Priority 1')) return 1;
    if (String(priority).startsWith('Priority 2')) return 2;
    return 3;
  };

  const opportunityColor = (opportunity) => OPPORTUNITY_COLORS[opportunity] || '#657879';

  const formatDate = (date, options = {}) => {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return 'Date TBA';
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: options.short ? 'short' : 'long',
      year: options.year === false ? undefined : 'numeric'
    }).format(date);
  };

  const formatLongDate = (date) => new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(date);

  const formatDateRange = (event) => {
    if (!event._start) return 'Date TBA';
    if (!event._end || dateKey(event._start) === dateKey(event._end)) return formatDate(event._start);
    if (event._start.getFullYear() === event._end.getFullYear() && event._start.getMonth() === event._end.getMonth()) {
      return `${event._start.getDate()}–${event._end.getDate()} ${MONTH_NAMES[event._start.getMonth()]} ${event._start.getFullYear()}`;
    }
    return `${formatDate(event._start, { short: true })} – ${formatDate(event._end, { short: true })}`;
  };

  const eventActiveOn = (event, date) => event._start && event._end && event._start <= date && event._end >= date;
  const eventOverlapsMonth = (event, month) => event._start && event._end && event._start <= endOfMonth(month) && event._end >= startOfMonth(month);

  const sortEvents = (items) => [...items].sort((a, b) => {
    const priorityDiff = priorityRank(a.priority) - priorityRank(b.priority);
    if (priorityDiff) return priorityDiff;
    const dateDiff = (a._start?.getTime() || 0) - (b._start?.getTime() || 0);
    if (dateDiff) return dateDiff;
    return a.event.localeCompare(b.event);
  });

  const getFilteredEvents = () => normalizedEvents.filter((event) => {
    if (state.search && !event._search.includes(state.search)) return false;
    if (state.priority !== 'all' && event.priority !== state.priority) return false;
    if (state.opportunity !== 'all' && event.opportunity !== state.opportunity) return false;
    if (state.country !== 'all' && event.country !== state.country) return false;
    if (state.mode !== 'all' && event.mode !== state.mode) return false;
    return true;
  });

  const currentMonth = () => MONTHS[state.monthIndex];

  const populateSelect = (element, values) => {
    values.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      element.appendChild(option);
    });
  };

  const initializeControls = () => {
    populateSelect(els.priorityFilter, [...new Set(EVENTS.map((e) => e.priority).filter(Boolean))].sort((a, b) => priorityRank(a) - priorityRank(b)));
    populateSelect(els.opportunityFilter, [...new Set(EVENTS.map((e) => e.opportunity).filter(Boolean))].sort());
    populateSelect(els.countryFilter, [...new Set(EVENTS.map((e) => e.country).filter(Boolean))].sort());
    populateSelect(els.modeFilter, [...new Set(EVENTS.map((e) => e.mode).filter(Boolean))].sort());

    MONTHS.forEach((month, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = monthLabel(month);
      els.monthJump.appendChild(option);
    });

    els.totalMetric.textContent = META.totalEvents ?? EVENTS.length;
    els.priorityMetric.textContent = META.priority1 ?? EVENTS.filter((e) => e.priority.startsWith('Priority 1')).length;
    els.bangladeshMetric.textContent = META.bangladeshEvents ?? EVENTS.filter((e) => e.country === 'Bangladesh').length;
    els.watchlistMetric.textContent = META.watchlistItems ?? WATCHLIST.length;
    els.watchlistCount.textContent = META.watchlistItems ?? WATCHLIST.length;
  };

  const renderLegend = () => {
    const types = [...new Set(EVENTS.map((e) => e.opportunity).filter(Boolean))];
    els.opportunityLegend.innerHTML = types.map((type) => `
      <span class="legend-item" style="color:${opportunityColor(type)}">
        <i class="legend-swatch"></i>${esc(type)}
      </span>
    `).join('');
  };

  const renderCalendar = (filtered) => {
    const month = currentMonth();
    const first = startOfMonth(month);
    const gridStart = addDays(first, -first.getDay());
    const todayKey = dateKey(new Date());
    const cells = [];

    for (let i = 0; i < 42; i += 1) {
      const date = addDays(gridStart, i);
      const inMonth = date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear();
      const events = inMonth ? sortEvents(filtered.filter((event) => eventActiveOn(event, date))) : [];
      const classNames = ['day-cell'];
      if (!inMonth) classNames.push('outside');
      if (events.length) classNames.push('has-events');
      if (dateKey(date) === todayKey) classNames.push('today');

      const preview = events.slice(0, 2).map((event) => `
        <span class="day-event-line" style="color:${opportunityColor(event.opportunity)}" title="${esc(event.event)}">${esc(event.event)}</span>
      `).join('');

      const bars = events.slice(0, 4).map((event) => `<i class="${priorityClass(event.priority)}" title="${esc(event.priority)}"></i>`).join('');

      const inner = `
        <span class="day-top">
          <span class="day-number">${date.getDate()}</span>
          ${events.length ? `<span class="event-count-badge">${events.length}</span>` : ''}
        </span>
        ${events.length ? `<span class="day-priority-bar">${bars}</span>` : ''}
        ${events.length ? `<span class="day-event-preview">${preview}${events.length > 2 ? `<span class="more-events">+${events.length - 2} more</span>` : ''}</span>` : ''}
      `;

      if (events.length) {
        cells.push(`<button class="${classNames.join(' ')}" type="button" role="gridcell" data-date="${dateKey(date)}" aria-label="${formatLongDate(date)}, ${events.length} events">${inner}</button>`);
      } else {
        cells.push(`<div class="${classNames.join(' ')}" role="gridcell" aria-label="${formatLongDate(date)}, no matching events">${inner}</div>`);
      }
    }

    els.calendarGrid.innerHTML = cells.join('');
  };

  const renderMonthSidebar = (filtered) => {
    const month = currentMonth();
    const monthEvents = sortEvents(filtered.filter((event) => eventOverlapsMonth(event, month)));
    const highCount = monthEvents.filter((event) => priorityRank(event.priority) === 1).length;
    const localCount = monthEvents.filter((event) => event.country === 'Bangladesh').length;

    els.monthEventCount.textContent = monthEvents.length;
    els.monthInsight.innerHTML = monthEvents.length
      ? `<strong>${highCount}</strong> high-priority ${highCount === 1 ? 'opportunity' : 'opportunities'}${localCount ? ` · <strong>${localCount}</strong> in Bangladesh` : ''}.`
      : 'No events match the active filters in this month.';

    if (!monthEvents.length) {
      els.monthEventList.innerHTML = emptyState('No monthly events', 'Change the month or clear one of the active filters.', true);
      return;
    }

    els.monthEventList.innerHTML = monthEvents.map((event) => {
      const displayDate = event._start < startOfMonth(month) ? startOfMonth(month) : event._start;
      return `
        <button class="month-event-item" type="button" data-event-id="${event.id}">
          <span class="mini-date"><strong>${displayDate.getDate()}</strong>${SHORT_MONTHS[displayDate.getMonth()]}</span>
          <span class="month-event-content">
            <span class="card-badges">
              <span class="badge priority-badge ${priorityClass(event.priority)}">${esc(priorityShort(event.priority))}</span>
            </span>
            <h4 title="${esc(event.event)}">${esc(event.event)}</h4>
            <span class="month-event-meta">${esc(event.country)}${event.city ? ` · ${esc(event.city)}` : ''}</span>
          </span>
        </button>
      `;
    }).join('');
  };

  const agendaCard = (event, index, date) => {
    const isMultiDay = event.startDate !== event.endDate;
    const rangeText = formatDateRange(event);
    return `
      <button class="agenda-card" type="button" data-event-id="${event.id}" style="--op-color:${opportunityColor(event.opportunity)}">
        <span class="agenda-index">${index + 1}</span>
        <span class="agenda-main">
          <span class="card-badges">
            <span class="badge priority-badge ${priorityClass(event.priority)}">${esc(priorityShort(event.priority))}</span>
            <span class="badge opportunity-badge">${esc(event.opportunity)}</span>
            <span class="badge mode-badge">${esc(event.mode || 'TBA')}</span>
          </span>
          <h4>${esc(event.event)}</h4>
          <p class="agenda-location">${esc(event.country)}${event.city ? ` · ${esc(event.city)}` : ''}</p>
          <p class="agenda-focus">${esc(event.focus || 'Event focus not specified.')}</p>
        </span>
        <span class="agenda-side">
          <strong>${esc(rangeText)}</strong>
          ${isMultiDay && date ? `<span>Active on ${esc(formatDate(date))}</span>` : '<span>Single-day event</span>'}
          <span class="open-label">View management details →</span>
        </span>
      </button>
    `;
  };

  const renderListView = (filtered) => {
    const month = currentMonth();
    const first = startOfMonth(month);
    const last = endOfMonth(month);
    const monthEvents = filtered.filter((event) => eventOverlapsMonth(event, month));
    const groups = [];
    let appearances = 0;

    for (let cursor = new Date(first); cursor <= last; cursor = addDays(cursor, 1)) {
      const active = sortEvents(filtered.filter((event) => eventActiveOn(event, cursor)));
      if (active.length) {
        appearances += active.length;
        groups.push({ date: new Date(cursor), events: active });
      }
    }

    els.listUniqueCount.textContent = `${monthEvents.length} unique ${monthEvents.length === 1 ? 'event' : 'events'}`;
    els.listAppearanceCount.textContent = `${appearances} date ${appearances === 1 ? 'entry' : 'entries'}`;

    if (!groups.length) {
      els.dateGroupedList.innerHTML = emptyState('No date groups to show', 'Change the month or adjust the active filters.');
      return;
    }

    els.dateGroupedList.innerHTML = groups.map((group) => `
      <section class="date-group" aria-labelledby="date-${dateKey(group.date)}">
        <div class="date-heading">
          <span class="date-number-box">
            <strong>${group.date.getDate()}</strong>
            <span>${SHORT_MONTHS[group.date.getMonth()]}</span>
          </span>
          <span class="date-heading-copy">
            <h3 id="date-${dateKey(group.date)}">${DAY_NAMES[group.date.getDay()]}</h3>
            <p>${group.events.length} ${group.events.length === 1 ? 'event' : 'events'} · ${group.date.getFullYear()}</p>
          </span>
        </div>
        <div class="date-event-stack">
          ${group.events.map((event, index) => agendaCard(event, index, group.date)).join('')}
        </div>
      </section>
    `).join('');
  };

  const emptyState = (title, message, small = false) => `
    <div class="empty-state${small ? ' small' : ''}">
      <div><strong>${esc(title)}</strong><span>${esc(message)}</span></div>
    </div>
  `;

  const renderFilterStatus = (filtered) => {
    const chips = [];
    if (state.search) chips.push({ key: 'search', label: `Search: “${els.searchInput.value.trim()}”` });
    if (state.priority !== 'all') chips.push({ key: 'priority', label: state.priority });
    if (state.opportunity !== 'all') chips.push({ key: 'opportunity', label: state.opportunity });
    if (state.country !== 'all') chips.push({ key: 'country', label: state.country });
    if (state.mode !== 'all') chips.push({ key: 'mode', label: state.mode });

    els.activeFilterChips.innerHTML = chips.map((chip) => `
      <span class="filter-chip">${esc(chip.label)}<button type="button" data-clear-filter="${chip.key}" aria-label="Clear ${esc(chip.label)}">×</button></span>
    `).join('');

    const monthCount = filtered.filter((event) => eventOverlapsMonth(event, currentMonth())).length;
    els.resultSummary.textContent = `${filtered.length} matching events · ${monthCount} in ${monthLabel(currentMonth())}`;
  };

  const syncQuickMetrics = () => {
    document.querySelectorAll('[data-quick-filter]').forEach((button) => button.classList.remove('is-active'));
    let active = 'all';
    if (state.priority.startsWith('Priority 1') && state.country === 'all' && !state.search && state.opportunity === 'all' && state.mode === 'all') active = 'priority1';
    if (state.country === 'Bangladesh' && state.priority === 'all' && !state.search && state.opportunity === 'all' && state.mode === 'all') active = 'bangladesh';
    document.querySelector(`[data-quick-filter="${active}"]`)?.classList.add('is-active');
  };

  const syncView = () => {
    const isCalendar = state.view === 'calendar';
    els.calendarView.hidden = !isCalendar;
    els.listView.hidden = isCalendar;
    els.calendarView.classList.toggle('is-active', isCalendar);
    els.listView.classList.toggle('is-active', !isCalendar);
    els.calendarViewBtn.classList.toggle('is-active', isCalendar);
    els.listViewBtn.classList.toggle('is-active', !isCalendar);
    els.calendarViewBtn.setAttribute('aria-pressed', String(isCalendar));
    els.listViewBtn.setAttribute('aria-pressed', String(!isCalendar));
    els.viewEyebrow.textContent = isCalendar ? 'CALENDAR VIEW' : 'DATE-GROUPED LIST VIEW';
    els.viewDescription.textContent = isCalendar
      ? 'Select a date to review every event active on that day.'
      : 'Each active date is shown as a section with numbered event cards.';
  };

  const renderAll = () => {
    const filtered = getFilteredEvents();
    const month = currentMonth();
    els.monthTitle.textContent = monthLabel(month);
    els.monthJump.value = String(state.monthIndex);
    els.prevMonthBtn.disabled = state.monthIndex === 0;
    els.nextMonthBtn.disabled = state.monthIndex === MONTHS.length - 1;
    renderFilterStatus(filtered);
    renderCalendar(filtered);
    renderMonthSidebar(filtered);
    renderListView(filtered);
    syncQuickMetrics();
    syncView();
  };

  const setView = (view) => {
    state.view = view === 'list' ? 'list' : 'calendar';
    try { localStorage.setItem('betopia-event-view', state.view); } catch (_) { /* storage may be blocked for local files */ }
    syncView();
    window.setTimeout(() => {
      document.querySelector(state.view === 'calendar' ? '#calendarGrid' : '#dateGroupedList')?.focus?.();
    }, 0);
  };

  const resetFilters = () => {
    state.search = '';
    state.priority = 'all';
    state.opportunity = 'all';
    state.country = 'all';
    state.mode = 'all';
    els.searchInput.value = '';
    els.priorityFilter.value = 'all';
    els.opportunityFilter.value = 'all';
    els.countryFilter.value = 'all';
    els.modeFilter.value = 'all';
    renderAll();
  };

  const setQuickFilter = (kind) => {
    if (kind === 'watchlist') {
      openWatchlist();
      return;
    }
    resetFilters();
    if (kind === 'priority1') {
      const p1 = [...els.priorityFilter.options].find((option) => option.value.startsWith('Priority 1'))?.value;
      if (p1) {
        state.priority = p1;
        els.priorityFilter.value = p1;
      }
    }
    if (kind === 'bangladesh') {
      state.country = 'Bangladesh';
      els.countryFilter.value = 'Bangladesh';
    }
    renderAll();
  };

  const getEventById = (id) => normalizedEvents.find((event) => event.id === id);

  const showModal = (modal) => {
    state.lastFocus = document.activeElement;
    [els.dateModal, els.detailModal, els.watchlistModal].forEach((item) => { item.hidden = true; });
    els.modalBackdrop.hidden = false;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => modal.querySelector('button, input, a')?.focus(), 20);
  };

  const closeModal = () => {
    els.modalBackdrop.hidden = true;
    [els.dateModal, els.detailModal, els.watchlistModal].forEach((item) => { item.hidden = true; });
    document.body.style.overflow = '';
    state.contextDate = null;
    state.returnToDate = false;
    state.lastFocus?.focus?.();
  };

  const openDateModal = (key) => {
    const date = parseISO(key);
    if (!date) return;
    const events = sortEvents(getFilteredEvents().filter((event) => eventActiveOn(event, date)));
    if (!events.length) return;
    state.contextDate = key;
    state.returnToDate = false;
    els.dateModalTitle.textContent = formatLongDate(date);
    els.dateModalSubtitle.textContent = `${events.length} matching ${events.length === 1 ? 'event' : 'events'} active on this date.`;
    els.dateModalBody.innerHTML = events.map((event, index) => `
      <button class="date-modal-card" type="button" data-event-id="${event.id}" data-from-date="true" style="--op-color:${opportunityColor(event.opportunity)}">
        <span class="agenda-index">${index + 1}</span>
        <span>
          <span class="card-badges">
            <span class="badge priority-badge ${priorityClass(event.priority)}">${esc(priorityShort(event.priority))}</span>
            <span class="badge opportunity-badge">${esc(event.opportunity)}</span>
          </span>
          <h3>${esc(event.event)}</h3>
          <p>${esc(event.country)}${event.city ? ` · ${esc(event.city)}` : ''} · ${esc(event.mode || 'TBA')} · ${esc(formatDateRange(event))}</p>
        </span>
      </button>
    `).join('');
    showModal(els.dateModal);
  };

  const detailField = (label, value, className = '') => `
    <div class="detail-field ${className}">
      <dt>${esc(label)}</dt>
      <dd>${esc(value || 'TBA')}</dd>
    </div>
  `;

  const linkCard = (label, url, kind = 'secondary') => {
    const available = isHttpUrl(url);
    return `
      <section class="event-link-card ${kind}">
        <span class="event-link-label">${esc(label)}</span>
        ${available ? `
          <a class="event-link-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>
            ${kind === 'primary' ? 'Open Official Event Page' : 'Open Organizer Website'}
          </a>
          <a class="event-link-raw" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>
        ` : `<span class="event-link-tba">TBA</span>`}
      </section>
    `;
  };

  const openDetail = (id, fromDate = false) => {
    const event = getEventById(id);
    if (!event) return;
    state.returnToDate = fromDate && Boolean(state.contextDate);

    els.detailBackBtn.innerHTML = state.returnToDate
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>Back to date'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>Close details';

    els.detailBody.innerHTML = `
      <section class="detail-hero" style="--op-color:${opportunityColor(event.opportunity)}">
        <span class="card-badges">
          <span class="badge priority-badge ${priorityClass(event.priority)}">${esc(priorityShort(event.priority))}</span>
          <span class="badge opportunity-badge">${esc(event.opportunity)}</span>
          <span class="badge mode-badge">${esc(event.mode || 'TBA')}</span>
        </span>
        <h2 id="detailTitle">${esc(event.event)}</h2>
        <p>${esc(event.country)}${event.city ? ` · ${esc(event.city)}` : ''} · ${esc(formatDateRange(event))}</p>
      </section>

      <dl class="detail-grid">
        ${detailField('Event ID', event.id)}
        ${detailField('Management Priority', event.priority)}
        ${detailField('Opportunity Type', event.opportunity)}
        ${detailField('Organizer', event.organizer, 'wide')}
        ${detailField('Start Date', event._start ? formatDate(event._start) : 'TBA')}
        ${detailField('End Date', event._end ? formatDate(event._end) : 'TBA')}
        ${detailField('Format / Mode', event.mode)}
        ${detailField('Country', event.country)}
        ${detailField('City / Venue', event.city, 'wide')}
        ${detailField('Event Focus', event.focus, 'full')}
        ${detailField('Suggested Owner', event.owner, 'wide')}
        ${detailField('Published Fee', event.fee)}
        ${detailField('Registration Status', event.status, 'wide')}
        ${detailField('Link Verification', event.linkVerification, 'full')}
      </dl>

      <div class="detail-callouts">
        <section class="detail-callout">
          <strong>Why it matters to Betopia</strong>
          <p>${esc(event.why || 'No additional relevance note was supplied.')}</p>
        </section>
        <section class="detail-callout action">
          <strong>Recommended action</strong>
          <p>${esc(event.action || 'No action recommendation was supplied.')}</p>
        </section>
      </div>
      <section class="event-links-panel">
        <div class="event-links-heading">
          <span>Direct access</span>
          <strong>Verified event links</strong>
        </div>
        <div class="event-link-grid">
          ${linkCard('Organizer Website', event.organizerWebsite, 'secondary')}
          ${linkCard('Official Event URL', event.officialUrl, 'primary')}
        </div>
      </section>
    `;
    showModal(els.detailModal);
  };

  const watchDateRange = (item) => {
    const start = parseISO(item.startDate);
    const end = parseISO(item.endDate);
    if (!start) return 'Date not confirmed';
    if (!end || item.startDate === item.endDate) return `Listed: ${formatDate(start)}`;
    return `Listed: ${formatDate(start, { short: true })} – ${formatDate(end, { short: true })}`;
  };

  const renderWatchlist = () => {
    const query = els.watchlistSearch.value.trim().toLowerCase();
    const items = WATCHLIST.filter((item) => [
      item.event, item.opportunity, item.organizer, item.country, item.city, item.why, item.verify, item.status,
      item.organizerWebsite, item.officialUrl, item.linkVerification
    ].join(' ').toLowerCase().includes(query));
    els.watchlistResultCount.textContent = items.length;

    if (!items.length) {
      els.watchlistBody.innerHTML = emptyState('No watchlist matches', 'Try a different keyword.');
      return;
    }

    els.watchlistBody.innerHTML = `<div class="watchlist-grid">${items.map((item) => `
      <article class="watch-card" style="--op-color:${opportunityColor(item.opportunity)}">
        <span class="card-badges">
          <span class="badge opportunity-badge">${esc(item.opportunity || 'Watchlist')}</span>
        </span>
        <h3>${esc(item.event)}</h3>
        <p class="watch-meta">${esc(item.organizer || 'Organizer TBA')} · ${esc(item.country || 'Country TBA')}${item.city ? ` · ${esc(item.city)}` : ''} · ${esc(watchDateRange(item))}</p>
        <section class="watch-section">
          <strong>Why it may matter</strong>
          <p>${esc(item.why || 'Potential opportunity retained for monitoring.')}</p>
        </section>
        <section class="watch-section verify">
          <strong>Must be verified</strong>
          <p>${esc(item.verify || 'Confirm official event details and registration status.')}</p>
        </section>
        <div class="watch-links">
          ${linkCard('Organizer Website', item.organizerWebsite, 'secondary')}
          ${linkCard('Event / Listing URL', item.officialUrl, 'primary')}
        </div>
        <p class="watch-verification"><strong>Link verification:</strong> ${esc(item.linkVerification || 'TBA')}</p>
      </article>
    `).join('')}</div>`;
  };

  const openWatchlist = () => {
    els.watchlistSearch.value = '';
    renderWatchlist();
    showModal(els.watchlistModal);
  };

  const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const exportCsv = () => {
    const filtered = getFilteredEvents();
    const headers = [
      'Event ID', 'Management Priority', 'Event', 'Opportunity Type', 'Country', 'City / Venue',
      'Start Date', 'End Date', 'Mode', 'Event Focus', 'Why It Matters to Betopia',
      'Recommended Action', 'Suggested Owner', 'Published Fee', 'Registration Status', 'Organizer',
      'Organizer Website', 'Official Event URL', 'Link Verification'
    ];
    const rows = filtered.map((event) => [
      event.id, event.priority, event.event, event.opportunity, event.country, event.city,
      event.startDate, event.endDate, event.mode, event.focus, event.why,
      event.action, event.owner, event.fee, event.status, event.organizer,
      event.organizerWebsite, event.officialUrl, event.linkVerification
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `betopia-events-${monthKey(currentMonth())}-filtered.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`${filtered.length} filtered events exported.`);
  };

  let toastTimer;
  const showToast = (message) => {
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('show');
    toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 2600);
  };

  const clearFilter = (key) => {
    if (key === 'search') {
      state.search = '';
      els.searchInput.value = '';
    } else if (key === 'priority') {
      state.priority = 'all';
      els.priorityFilter.value = 'all';
    } else if (key === 'opportunity') {
      state.opportunity = 'all';
      els.opportunityFilter.value = 'all';
    } else if (key === 'country') {
      state.country = 'all';
      els.countryFilter.value = 'all';
    } else if (key === 'mode') {
      state.mode = 'all';
      els.modeFilter.value = 'all';
    }
    renderAll();
  };

  const moveMonth = (delta) => {
    const next = Math.max(0, Math.min(MONTHS.length - 1, state.monthIndex + delta));
    if (next === state.monthIndex) return;
    state.monthIndex = next;
    renderAll();
    document.querySelector('.content-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bindEvents = () => {
    els.searchInput.addEventListener('input', () => {
      state.search = els.searchInput.value.trim().toLowerCase();
      renderAll();
    });
    els.priorityFilter.addEventListener('change', () => { state.priority = els.priorityFilter.value; renderAll(); });
    els.opportunityFilter.addEventListener('change', () => { state.opportunity = els.opportunityFilter.value; renderAll(); });
    els.countryFilter.addEventListener('change', () => { state.country = els.countryFilter.value; renderAll(); });
    els.modeFilter.addEventListener('change', () => { state.mode = els.modeFilter.value; renderAll(); });
    els.resetFiltersBtn.addEventListener('click', resetFilters);

    document.querySelectorAll('[data-quick-filter]').forEach((button) => {
      button.addEventListener('click', () => setQuickFilter(button.dataset.quickFilter));
    });

    els.calendarViewBtn.addEventListener('click', () => setView('calendar'));
    els.listViewBtn.addEventListener('click', () => setView('list'));
    els.prevMonthBtn.addEventListener('click', () => moveMonth(-1));
    els.nextMonthBtn.addEventListener('click', () => moveMonth(1));
    els.monthJump.addEventListener('change', () => { state.monthIndex = Number(els.monthJump.value); renderAll(); });

    els.calendarGrid.addEventListener('click', (event) => {
      const day = event.target.closest('[data-date]');
      if (day) openDateModal(day.dataset.date);
    });

    [els.monthEventList, els.dateGroupedList].forEach((container) => {
      container.addEventListener('click', (event) => {
        const card = event.target.closest('[data-event-id]');
        if (card) openDetail(card.dataset.eventId, false);
      });
    });

    els.dateModalBody.addEventListener('click', (event) => {
      const card = event.target.closest('[data-event-id]');
      if (card) openDetail(card.dataset.eventId, true);
    });

    els.detailBackBtn.addEventListener('click', () => {
      if (state.returnToDate && state.contextDate) openDateModal(state.contextDate);
      else closeModal();
    });

    els.openWatchlistBtn.addEventListener('click', openWatchlist);
    els.watchlistSearch.addEventListener('input', renderWatchlist);
    els.exportBtn.addEventListener('click', exportCsv);

    els.developerCreditBtn?.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = !els.developerCreditPanel.hidden;
      els.developerCreditPanel.hidden = isOpen;
      els.developerCreditBtn.setAttribute('aria-expanded', String(!isOpen));
    });
    els.developerCreditPanel?.addEventListener('click', (event) => event.stopPropagation());
    document.addEventListener('click', () => {
      if (els.developerCreditPanel && !els.developerCreditPanel.hidden) {
        els.developerCreditPanel.hidden = true;
        els.developerCreditBtn.setAttribute('aria-expanded', 'false');
      }
    });

    els.activeFilterChips.addEventListener('click', (event) => {
      const button = event.target.closest('[data-clear-filter]');
      if (button) clearFilter(button.dataset.clearFilter);
    });

    document.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModal));
    els.modalBackdrop.addEventListener('click', (event) => { if (event.target === els.modalBackdrop) closeModal(); });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && els.developerCreditPanel && !els.developerCreditPanel.hidden) {
        els.developerCreditPanel.hidden = true;
        els.developerCreditBtn.setAttribute('aria-expanded', 'false');
        return;
      }
      if (event.key === 'Escape' && !els.modalBackdrop.hidden) {
        closeModal();
        return;
      }
      const tag = document.activeElement?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (event.key === '/' && !typing) {
        event.preventDefault();
        els.searchInput.focus();
      }
      if (event.altKey && event.key === 'ArrowLeft') moveMonth(-1);
      if (event.altKey && event.key === 'ArrowRight') moveMonth(1);
      if (event.altKey && event.key.toLowerCase() === 'v') {
        event.preventDefault();
        setView(state.view === 'calendar' ? 'list' : 'calendar');
      }
    });
  };

  initializeControls();
  renderLegend();
  bindEvents();
  renderAll();
})();
