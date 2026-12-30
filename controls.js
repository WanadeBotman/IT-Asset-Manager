// ──────────────────────────────────────────────
//  Custom select menus and date pickers
//  The native <select> and <input> keep the value, so forms work as before
// ──────────────────────────────────────────────
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = id => `<svg class="ico"><use href="#${id}"/></svg>`;
  let openPop = null;

  function closeOpen() {
    if (!openPop) return;
    const p = openPop;
    openPop = null;
    p.close();
  }

  // Keep a popover inside the viewport: open upwards when there is no room below
  function place(pop, anchor) {
    pop.classList.remove('up');
    const a = anchor.getBoundingClientRect();
    const h = pop.offsetHeight;
    if (a.bottom + h + 12 > window.innerHeight && a.top - h - 12 > 0) pop.classList.add('up');
  }

  document.addEventListener('pointerdown', e => {
    if (openPop && !openPop.root.contains(e.target)) closeOpen();
  });
  window.addEventListener('resize', closeOpen);

  // ─── Select ─────────────────────────────────
  const TYPE_ICON = { Laptop: 't-laptop', Desktop: 't-desktop', Monitor: 't-monitor', Printer: 't-printer', Router: 't-router', Server: 't-server', Other: 't-other' };

  function optionHTML(opt, kind, selected, idx) {
    const text = opt.textContent.trim();
    const [main, ...rest] = text.split(' · ');
    let lead = '';
    if (kind === 'type') lead = `<span class="type-ico type-ico-sm">${icon(TYPE_ICON[opt.value] || 't-other')}</span>`;
    if (kind === 'status') lead = `<span class="menu-dot s-${esc(opt.value.toLowerCase())}"></span>`;
    if (kind === 'employee') {
      const parts = main.trim().split(/\s+/);
      const ini = ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
      lead = `<span class="avatar avatar-sm">${esc(ini)}</span>`;
    }
    return `
      <div class="menu-opt${selected ? ' is-selected' : ''}" role="option" id="${opt.parentElement.id || 'sel'}-opt-${idx}" data-value="${esc(opt.value)}" aria-selected="${selected}">
        ${lead}
        <span class="menu-text"><span>${esc(main)}</span>${rest.length ? `<small>${esc(rest.join(' · '))}</small>` : ''}</span>
        ${icon('i-check')}
      </div>`;
  }

  function enhanceSelect(select) {
    const wrap = select.closest('.select');
    const kind = select.dataset.kind || '';
    select.classList.add('native-hidden');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'sel-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    const label = document.querySelector(`label[for="${select.id}"]`);
    if (label) { label.htmlFor = select.id + '-trigger'; }
    trigger.id = select.id + '-trigger';
    wrap.insertBefore(trigger, select);

    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.setAttribute('role', 'listbox');
    menu.tabIndex = -1;
    wrap.appendChild(menu);

    let active = -1;
    const opts = () => [...select.options].filter(o => o.value !== '');

    function sync() {
      const opt = select.options[select.selectedIndex];
      const empty = !opt || opt.value === '';
      let lead = '';
      if (!empty && kind === 'type') lead = `<span class="type-ico type-ico-sm">${icon(TYPE_ICON[opt.value] || 't-other')}</span>`;
      if (!empty && kind === 'status') lead = `<span class="menu-dot s-${esc(opt.value.toLowerCase())}"></span>`;
      const text = opt ? opt.textContent.trim() : '';
      trigger.innerHTML = `${lead}<span class="sel-value${empty ? ' is-placeholder' : ''}">${esc(text)}</span>`;
      trigger.disabled = select.disabled;
    }

    function setActive(i) {
      const items = menu.querySelectorAll('.menu-opt');
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach((el, n) => el.classList.toggle('is-active', n === active));
      items[active].scrollIntoView({ block: 'nearest' });
      menu.setAttribute('aria-activedescendant', items[active].id);
    }

    function choose(value) {
      if (select.value !== value) {
        select.value = value;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      sync();
      pop.close();
      trigger.focus();
    }

    const pop = {
      root: wrap,
      open() {
        closeOpen();
        const list = opts();
        menu.innerHTML = list.length
          ? list.map((o, i) => optionHTML(o, kind, o.value === select.value, i)).join('')
          : '<p class="menu-empty">Nothing to choose yet</p>';
        wrap.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        openPop = pop;
        place(menu, trigger);
        const cur = list.findIndex(o => o.value === select.value);
        setActive(cur >= 0 ? cur : 0);
        menu.focus({ preventScroll: true });
      },
      close() {
        wrap.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        if (openPop === pop) openPop = null;
      }
    };

    trigger.addEventListener('click', () => (wrap.classList.contains('is-open') ? pop.close() : pop.open()));
    trigger.addEventListener('keydown', e => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); pop.open(); }
    });
    menu.addEventListener('click', e => {
      const o = e.target.closest('.menu-opt');
      if (o) choose(o.dataset.value);
    });
    menu.addEventListener('pointermove', e => {
      const o = e.target.closest('.menu-opt');
      if (o) setActive([...menu.children].indexOf(o));
    });
    let typed = '', typedTimer;
    menu.addEventListener('keydown', e => {
      const items = menu.querySelectorAll('.menu-opt');
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(items.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (items[active]) choose(items[active].dataset.value); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pop.close(); trigger.focus(); }
      else if (e.key === 'Tab') { pop.close(); }
      else if (e.key.length === 1) {
        typed += e.key.toLowerCase();
        clearTimeout(typedTimer); typedTimer = setTimeout(() => (typed = ''), 600);
        const i = [...items].findIndex(el => el.textContent.trim().toLowerCase().startsWith(typed));
        if (i >= 0) setActive(i);
      }
    });

    // Options can be rebuilt by the app (the assign dialog) and forms can reset
    new MutationObserver(sync).observe(select, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    select.addEventListener('change', sync);
    select.form?.addEventListener('reset', () => setTimeout(sync));
    select._sync = sync;
    sync();
  }

  // ─── Date picker ────────────────────────────
  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromISO = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const fmt = d => d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
  const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString('en-ZA', { month: 'short' }));
  const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  function enhanceDate(input) {
    const field = input.closest('.field');
    const placeholder = input.dataset.placeholder || 'Choose a date';
    input.type = 'hidden';

    const wrap = document.createElement('div');
    wrap.className = 'date';
    input.after(wrap);
    wrap.appendChild(input);

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'sel-trigger dp-trigger';
    trigger.id = input.id + '-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    const label = field.querySelector(`label[for="${input.id}"]`);
    if (label) label.htmlFor = trigger.id;
    wrap.appendChild(trigger);

    const pop = document.createElement('div');
    pop.className = 'dp';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', label ? label.textContent : 'Choose a date');
    wrap.appendChild(pop);

    let view = new Date();     // month being shown
    let focus = null;          // keyboard focus day
    let mode = 'days';

    const minDate = () => {
      const other = input.dataset.after && document.getElementById(input.dataset.after);
      return other && other.value ? fromISO(other.value) : null;
    };

    function sync() {
      const d = fromISO(input.value);
      trigger.innerHTML = `${icon('i-calendar')}<span class="sel-value${d ? '' : ' is-placeholder'}">${d ? esc(fmt(d)) : esc(placeholder)}</span>`;
    }

    function set(value) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    }

    function render() {
      const selected = fromISO(input.value);
      const today = new Date();
      const min = minDate();
      const y = view.getFullYear(), m = view.getMonth();

      if (mode === 'months') {
        pop.innerHTML = `
          <div class="dp-head">
            <button type="button" class="dp-title" data-act="days">${y}</button>
            <div class="dp-nav">
              <button type="button" class="icon-btn" data-act="prev" aria-label="Previous year">${icon('i-chev-left')}</button>
              <button type="button" class="icon-btn" data-act="next" aria-label="Next year">${icon('i-chev-right')}</button>
            </div>
          </div>
          <div class="dp-months">
            ${MONTHS.map((name, i) => {
              const cls = [selected && selected.getFullYear() === y && selected.getMonth() === i ? 'is-selected' : '',
                today.getFullYear() === y && today.getMonth() === i ? 'is-today' : ''].join(' ');
              return `<button type="button" class="dp-month ${cls}" data-month="${i}">${name}</button>`;
            }).join('')}
          </div>`;
        return;
      }

      const first = new Date(y, m, 1);
      const start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
      const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
      if (!focus || focus.getMonth() !== m || focus.getFullYear() !== y) {
        focus = selected && selected.getMonth() === m && selected.getFullYear() === y ? selected
          : today.getMonth() === m && today.getFullYear() === y ? today : first;
      }

      pop.innerHTML = `
        <div class="dp-head">
          <button type="button" class="dp-title" data-act="months" aria-label="Choose month and year">
            ${view.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}${icon('i-chevron')}
          </button>
          <div class="dp-nav">
            <button type="button" class="icon-btn" data-act="prev" aria-label="Previous month">${icon('i-chev-left')}</button>
            <button type="button" class="icon-btn" data-act="next" aria-label="Next month">${icon('i-chev-right')}</button>
          </div>
        </div>
        <div class="dp-grid" role="grid">
          ${WEEKDAYS.map(w => `<span class="dp-wd">${w}</span>`).join('')}
          ${days.map(d => {
            const out = d.getMonth() !== m;
            const disabled = min && d < min;
            const cls = ['dp-day', out ? 'is-out' : '', sameDay(d, today) ? 'is-today' : '', sameDay(d, selected) ? 'is-selected' : ''].join(' ');
            return `<button type="button" class="${cls}" data-date="${toISO(d)}" tabindex="${sameDay(d, focus) ? 0 : -1}" ${disabled ? 'disabled' : ''} aria-label="${fmt(d)}">${d.getDate()}</button>`;
          }).join('')}
        </div>
        <div class="dp-foot">
          <button type="button" class="text-btn" data-act="today">Today</button>
          <button type="button" class="text-btn muted-btn" data-act="clear">Clear</button>
        </div>`;
    }

    function focusDay() {
      const el = pop.querySelector(`[data-date="${toISO(focus)}"]`);
      el?.focus({ preventScroll: true });
    }

    const api = {
      root: wrap,
      open() {
        closeOpen();
        const sel = fromISO(input.value);
        const min = minDate();
        view = sel || (min && min > new Date() ? min : new Date());
        view = new Date(view.getFullYear(), view.getMonth(), 1);
        focus = null; mode = 'days';
        render();
        wrap.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        openPop = api;
        place(pop, trigger);
        focusDay();
      },
      close() {
        wrap.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        if (openPop === api) openPop = null;
      }
    };

    trigger.addEventListener('click', () => (wrap.classList.contains('is-open') ? api.close() : api.open()));
    trigger.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); api.open(); } });

    pop.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (b.dataset.date) { set(b.dataset.date); api.close(); trigger.focus(); return; }
      if (b.dataset.month) { view = new Date(view.getFullYear(), Number(b.dataset.month), 1); mode = 'days'; focus = null; render(); focusDay(); return; }
      if (act === 'prev' || act === 'next') {
        const step = act === 'prev' ? -1 : 1;
        view = mode === 'months' ? new Date(view.getFullYear() + step, view.getMonth(), 1) : new Date(view.getFullYear(), view.getMonth() + step, 1);
        focus = null; render();
        pop.querySelector(`[data-act="${act}"]`)?.focus();
      }
      if (act === 'months' || act === 'days') { mode = act; render(); pop.querySelector('.dp-title')?.focus(); }
      if (act === 'today') { set(toISO(new Date())); api.close(); trigger.focus(); }
      if (act === 'clear') { set(''); api.close(); trigger.focus(); }
    });

    pop.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); api.close(); trigger.focus(); return; }
      if (mode !== 'days' || !e.target.dataset.date) return;
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (moves[e.key] || e.key === 'PageUp' || e.key === 'PageDown') {
        e.preventDefault();
        const d = fromISO(e.target.dataset.date);
        focus = e.key === 'PageUp' ? new Date(d.getFullYear(), d.getMonth() - 1, d.getDate())
          : e.key === 'PageDown' ? new Date(d.getFullYear(), d.getMonth() + 1, d.getDate())
          : new Date(d.getFullYear(), d.getMonth(), d.getDate() + moves[e.key]);
        if (focus.getMonth() !== view.getMonth() || focus.getFullYear() !== view.getFullYear()) {
          view = new Date(focus.getFullYear(), focus.getMonth(), 1);
          const keep = focus; render(); focus = keep;
          pop.querySelectorAll('.dp-day').forEach(b => (b.tabIndex = b.dataset.date === toISO(focus) ? 0 : -1));
        }
        focusDay();
      }
    });

    // Hidden inputs keep their value through form.reset(), so clear them here
    input.form?.addEventListener('reset', () => setTimeout(() => { input.value = ''; sync(); }));
    input._sync = sync;
    sync();
  }

  document.querySelectorAll('.select select').forEach(enhanceSelect);
  document.querySelectorAll('input[type="date"]').forEach(enhanceDate);
})();
