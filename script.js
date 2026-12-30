// ──────────────────────────────────────────────
//  IT Asset & Device Management – LocalStorage
// ──────────────────────────────────────────────

const STORAGE_KEYS = {
  DEVICES:    'assetflow_devices',
  EMPLOYEES:  'assetflow_employees',
  ASSIGNMENTS:'assetflow_assignments'
};

let devices    = JSON.parse(localStorage.getItem(STORAGE_KEYS.DEVICES))    || [];
let employees  = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES))  || [];
let assignments= JSON.parse(localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS))|| [];

// ─── Sample data ─────────────────────────────────
// Loaded once, on a first visit, so the app has something to show.
// Dates are relative to today, so some warranties are always close to expiring.
function seedSampleData() {
  const day = n => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  employees = [
    { id: 1, name: 'Thandeka Mokoena', employeeId: 'EMP-1001', department: 'Finance',     role: 'Accountant',        email: 'thandeka.m@example.com' },
    { id: 2, name: 'Pieter van Wyk',   employeeId: 'EMP-1002', department: 'IT',          role: 'Systems Engineer',  email: 'pieter.vw@example.com' },
    { id: 3, name: 'Lerato Dlamini',   employeeId: 'EMP-1003', department: 'Sales',       role: 'Account Manager',   email: 'lerato.d@example.com' },
    { id: 4, name: 'Sipho Ndlovu',     employeeId: 'EMP-1004', department: 'Operations',  role: 'Operations Lead',   email: 'sipho.n@example.com' },
    { id: 5, name: 'Aisha Patel',      employeeId: 'EMP-1005', department: 'Marketing',   role: 'Designer',          email: 'aisha.p@example.com' },
    { id: 6, name: 'Johan Botha',      employeeId: 'EMP-1006', department: 'IT',          role: 'Support Technician',email: 'johan.b@example.com' }
  ];

  devices = [
    { id: 1,  assetTag: 'LT-0142', type: 'Laptop',  model: 'Dell Latitude 5440',     purchaseDate: day(-410), warrantyExpiry: day(320), status: 'Active',  assignedTo: 1 },
    { id: 2,  assetTag: 'LT-0157', type: 'Laptop',  model: 'Lenovo ThinkPad T14',    purchaseDate: day(-1080), warrantyExpiry: day(12), status: 'Active',  assignedTo: 3 },
    { id: 3,  assetTag: 'LT-0163', type: 'Laptop',  model: 'MacBook Air M2',         purchaseDate: day(-230), warrantyExpiry: day(500), status: 'Active',  assignedTo: 5 },
    { id: 4,  assetTag: 'LT-0171', type: 'Laptop',  model: 'HP EliteBook 840',       purchaseDate: day(-1140), warrantyExpiry: day(-45), status: 'Repair', assignedTo: null },
    { id: 5,  assetTag: 'DT-0038', type: 'Desktop', model: 'HP ProDesk 400 G9',      purchaseDate: day(-700), warrantyExpiry: day(25), status: 'Active',  assignedTo: 4 },
    { id: 6,  assetTag: 'DT-0041', type: 'Desktop', model: 'Dell OptiPlex 7010',     purchaseDate: day(-150), warrantyExpiry: day(950), status: 'Active',  assignedTo: 2 },
    { id: 7,  assetTag: 'MN-0210', type: 'Monitor', model: 'Dell P2423D 24"',        purchaseDate: day(-400), warrantyExpiry: day(680), status: 'Active',  assignedTo: 1 },
    { id: 8,  assetTag: 'MN-0214', type: 'Monitor', model: 'LG 27UP850 27"',         purchaseDate: day(-90),  warrantyExpiry: day(1000), status: 'Active', assignedTo: 5 },
    { id: 9,  assetTag: 'PR-0007', type: 'Printer', model: 'HP LaserJet Pro M404',   purchaseDate: day(-1200), warrantyExpiry: day(-130), status: 'Active', assignedTo: null },
    { id: 10, assetTag: 'RT-0003', type: 'Router',  model: 'MikroTik hEX S',         purchaseDate: day(-500), warrantyExpiry: day(6), status: 'Active',  assignedTo: null },
    { id: 11, assetTag: 'SV-0002', type: 'Server',  model: 'Dell PowerEdge R250',    purchaseDate: day(-600), warrantyExpiry: day(480), status: 'Active',  assignedTo: null },
    { id: 12, assetTag: 'LT-0098', type: 'Laptop',  model: 'Lenovo IdeaPad 5',       purchaseDate: day(-1600), warrantyExpiry: day(-500), status: 'Retired', assignedTo: null }
  ];

  const ago = n => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString();
  };
  assignments = [
    { deviceId: 1, employeeId: 1, assignedAt: ago(400) },
    { deviceId: 7, employeeId: 1, assignedAt: ago(390) },
    { deviceId: 2, employeeId: 3, assignedAt: ago(300) },
    { deviceId: 3, employeeId: 5, assignedAt: ago(220) },
    { deviceId: 8, employeeId: 5, assignedAt: ago(85) },
    { deviceId: 5, employeeId: 4, assignedAt: ago(640) },
    { deviceId: 6, employeeId: 2, assignedAt: ago(140) }
  ];

  localStorage.setItem('assetflow_seeded', '1');
  save();
}

if (!localStorage.getItem('assetflow_seeded') && !devices.length && !employees.length && !assignments.length) {
  seedSampleData();
}

// ─── Helpers ─────────────────────────────────────
function save() {
  localStorage.setItem(STORAGE_KEYS.DEVICES,     JSON.stringify(devices));
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES,   JSON.stringify(employees));
  localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
}

const $ = id => document.getElementById(id);

function findDevice(id)    { return devices.find(d => d.id === id); }
function findEmployee(id)  { return employees.find(e => e.id === id); }

function generateId(arr) {
  return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1;
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Dates are stored as YYYY-MM-DD, read them as local calendar days
function parseDate(str) {
  if (!str) return null;
  const [y, m, d] = str.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function startOfToday() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function daysUntil(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return Infinity;
  return Math.round((d - startOfToday()) / 86400000);
}

function formatDate(str) {
  const d = typeof str === 'string' && str.length <= 10 ? parseDate(str) : new Date(str);
  if (!d || isNaN(d)) return '';
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function warrantyState(dev) {
  const days = daysUntil(dev.warrantyExpiry);
  if (days === Infinity) return { key: 'none', days, text: 'No warranty date' };
  if (days < 0)   return { key: 'danger',  days, text: `Expired ${plural(-days, 'day')} ago` };
  if (days === 0) return { key: 'warning', days, text: 'Ends today' };
  if (days <= 30) return { key: 'warning', days, text: `Ends in ${plural(days, 'day')}` };
  return { key: 'ok', days, text: `Ends in ${plural(days, 'day')}` };
}

const STATUS_LABEL = { Active: 'Active', Repair: 'In repair', Retired: 'Retired', Lost: 'Lost' };

function statusHTML(status) {
  const s = status || 'Active';
  return `<span class="status s-${esc(s.toLowerCase())}">${esc(STATUS_LABEL[s] || s)}</span>`;
}

const tagHTML = (tag, extra = '') => `<span class="tag ${extra}">${esc(tag)}</span>`;

const TYPE_ICONS = { Laptop: 't-laptop', Desktop: 't-desktop', Monitor: 't-monitor', Printer: 't-printer', Router: 't-router', Server: 't-server' };
const typeIcon = (type, extra = '') => `<span class="type-ico ${extra}" aria-hidden="true"><svg class="ico"><use href="#${TYPE_ICONS[type] || 't-other'}"/></svg></span>`;
const deviceCell = dev => `<span class="device-cell">${typeIcon(dev.type)}<span><span class="cell-main">${esc(dev.type)}</span><span class="cell-sub">${esc(dev.model || 'No model')}</span></span></span>`;

function initials(name) {
  const parts = String(name || '').trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function warrantyLists() {
  const expired  = devices.filter(d => warrantyState(d).key === 'danger');
  const expiring = devices.filter(d => warrantyState(d).key === 'warning');
  return { expired, expiring };
}

let toastTimer;
function toast(text) {
  $('toast-text').textContent = text;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
}

// ─── Notification System ─────────────────────────
function updateNotifications() {
  const { expired, expiring } = warrantyLists();
  const items = [...expired, ...expiring].sort((a, b) => daysUntil(a.warrantyExpiry) - daysUntil(b.warrantyExpiry));
  const count = items.length;

  const badge = $('notification-count');
  badge.textContent = count;
  badge.classList.toggle('is-zero', count === 0);

  const panel = $('notification-panel');
  if (count === 0) {
    panel.innerHTML = '<div class="np-head">Warranty alerts</div><p class="np-empty">No warranties need attention</p>';
    return;
  }
  panel.innerHTML = `<div class="np-head">Warranty alerts <span>${count}</span></div>` + items.map(dev => {
    const w = warrantyState(dev);
    return `
      <button class="notification-item ${w.key}" data-find="${esc(dev.assetTag)}">
        ${tagHTML(dev.assetTag, 'tag-light')}
        ${typeIcon(dev.type, 'type-ico-sm')}<span class="ni-body">${esc(dev.type)}<span class="ni-sub">${esc(dev.model || 'No model')}</span></span>
        <span class="ni-days">${w.days < 0 ? `${-w.days}d ago` : w.days === 0 ? 'today' : `in ${w.days}d`}</span>
      </button>`;
  }).join('');
}

// ─── Dashboard ───────────────────────────────────
function renderDashboard() {
  const { expired, expiring } = warrantyLists();
  const active = devices.filter(d => (d.status || 'Active') === 'Active').length;
  const repair = devices.filter(d => d.status === 'Repair').length;

  $('stat-total').textContent    = devices.length;
  $('stat-assigned').textContent = assignments.length;
  $('stat-expiring').textContent = expiring.length;
  $('stat-expired').textContent  = expired.length;

  $('stat-total-sub').textContent = devices.length
    ? `${active} active${repair ? ` · ${repair} in repair` : ''}`
    : 'Add your first device';
  const unassigned = devices.length - assignments.length;
  $('stat-assigned-sub').textContent = devices.length ? `${unassigned} not assigned` : '\u00a0';

  const next = [...expiring].sort((a, b) => daysUntil(a.warrantyExpiry) - daysUntil(b.warrantyExpiry))[0];
  $('stat-expiring-sub').textContent = next
    ? `Next: ${next.assetTag}, ${warrantyState(next).text.toLowerCase()}`
    : 'None in the next 30 days';
  const oldest = [...expired].sort((a, b) => daysUntil(a.warrantyExpiry) - daysUntil(b.warrantyExpiry))[0];
  $('stat-expired-sub').textContent = oldest
    ? `Longest: ${oldest.assetTag}, ${plural(-daysUntil(oldest.warrantyExpiry), 'day')}`
    : 'All warranties current';

  // Alerts list: expired first, then those running out soonest
  const alerts = [...expired, ...expiring].sort((a, b) => daysUntil(a.warrantyExpiry) - daysUntil(b.warrantyExpiry));
  $('alert-list').innerHTML = alerts.length
    ? alerts.map(dev => {
        const w = warrantyState(dev);
        return `
          <div class="alert-item ${w.key}">
            ${tagHTML(dev.assetTag)}
            <span class="ai-model">${typeIcon(dev.type, 'type-ico-sm')}<span>${esc(dev.type)}${dev.model ? ' · ' + esc(dev.model) : ''}</span></span>
            <span class="ai-days">${esc(w.text)}</span>
          </div>`;
      }).join('')
    : '<p class="alert-empty">No warranties expire in the next 30 days</p>';

  // By type
  const types = {};
  devices.forEach(d => { types[d.type] = (types[d.type] || 0) + 1; });
  const typeRows = Object.entries(types).sort((a, b) => b[1] - a[1]);
  const max = typeRows[0]?.[1] || 1;
  $('type-list').innerHTML = typeRows.length
    ? typeRows.map(([type, n]) => `
        <div class="bar-row"><span>${typeIcon(type, 'type-ico-sm')}${esc(type)}</span><div class="bar-track"><div class="bar-fill" style="width:${(n / max) * 100}%"></div></div><b>${n}</b></div>`).join('')
    : '<p class="alert-empty">No devices yet</p>';

  // By status
  const order = ['Active', 'Repair', 'Retired', 'Lost'];
  const counts = order.map(s => [s, devices.filter(d => (d.status || 'Active') === s).length]);
  const total = devices.length || 1;
  $('status-bar').innerHTML = counts.filter(([, n]) => n)
    .map(([s, n]) => `<i class="s-${s.toLowerCase()}" style="width:${(n / total) * 100}%;background:var(--s)"></i>`).join('');
  $('status-legend').innerHTML = counts
    .map(([s, n]) => `<span><span class="status s-${s.toLowerCase()}">${STATUS_LABEL[s]}</span><b>${n}</b></span>`).join('');

  renderTimeline();
  updateNotifications();
}

// Warranty timeline: one row per device type, expired on the left,
// the next 12 months in the middle, anything later on the right
const TL_RANGE = 365;

function timelineChip(dev) {
  const w = warrantyState(dev);
  return `<button type="button" class="tl-chip ${w.key}" data-find="${esc(dev.assetTag)}" data-tip="${dev.id}"><i></i>${esc(dev.assetTag)}</button>`;
}

function renderTimeline() {
  const el = $('timeline');
  if (!el) return;
  const dated = devices.filter(d => d.warrantyExpiry);
  if (!dated.length) {
    el.innerHTML = '<p class="alert-empty">Add warranty dates to your devices to see them here</p>';
    return;
  }

  const byDays = (a, b) => daysUntil(a.warrantyExpiry) - daysUntil(b.warrantyExpiry);
  const typeOrder = ['Laptop', 'Desktop', 'Monitor', 'Printer', 'Router', 'Server', 'Other'];
  const types = [...new Set(dated.map(d => d.type))]
    .sort((a, b) => (typeOrder.indexOf(a) + 99 * (typeOrder.indexOf(a) < 0)) - (typeOrder.indexOf(b) + 99 * (typeOrder.indexOf(b) < 0)));

  // Month marks across the next 12 months
  const today = startOfToday();
  const marks = [];
  for (let m = 1; m <= 12; m++) {
    const d = new Date(today.getFullYear(), today.getMonth() + m, 1);
    const off = Math.round((d - today) / 86400000);
    if (off > TL_RANGE) break;
    marks.push({ pct: (off / TL_RANGE) * 100, d });
  }
  const bands = [{ from: 0, to: marks[0]?.pct ?? 100 }, ...marks.map((m, i) => ({ from: m.pct, to: marks[i + 1]?.pct ?? 100 }))];

  const rows = types.map((type, r) => {
    const list = dated.filter(d => d.type === type).sort(byDays);
    const past  = list.filter(d => daysUntil(d.warrantyExpiry) < 0);
    const later = list.filter(d => daysUntil(d.warrantyExpiry) > TL_RANGE);
    const total = devices.filter(d => d.type === type).length;
    const line = r + 2;
    return `
      <div class="tl-label" style="grid-row:${line}">${typeIcon(type)}<span>${esc(type)}</span><b>${total}</b></div>
      <div class="tl-cell tl-past" style="grid-row:${line}">${past.map(timelineChip).join('')}</div>
      <div class="tl-cell tl-main" style="grid-row:${line}" data-type="${esc(type)}"></div>
      <div class="tl-cell tl-later" style="grid-row:${line}">${later.map(timelineChip).join('')}</div>`;
  }).join('');

  el.innerHTML = `
    <div class="tl-scroll">
      <div class="tl-grid" style="--rows:${types.length}">
        <div class="tl-corner"></div>
        <div class="tl-colhead tl-colhead-past">Expired</div>
        <div class="tl-colhead tl-months">
          ${marks.filter(m => m.pct > 7).map(m => `<span style="left:${m.pct}%">${m.d.toLocaleDateString('en-ZA', { month: 'short' })}${m.d.getMonth() === 0 ? `<em>${m.d.getFullYear()}</em>` : ''}</span>`).join('')}
        </div>
        <div class="tl-colhead tl-colhead-later">Later</div>
        <div class="tl-bg">
          ${bands.map((b, i) => i % 2 ? `<div class="tl-band" style="left:${b.from}%;width:${b.to - b.from}%"></div>` : '').join('')}
          ${marks.map(m => `<div class="tl-tick" style="left:${m.pct}%"></div>`).join('')}
          <div class="tl-soon" style="width:${(30 / TL_RANGE) * 100}%"><span>30 days</span></div>
          <div class="tl-today"><span>Today</span></div>
        </div>
        ${rows}
      </div>
    </div>
    <div class="tl-tip" id="tl-tip" role="tooltip"></div>`;

  // Place each device at its date, in lanes so tags never overlap
  const LANE = 30;
  el.querySelectorAll('.tl-main').forEach(cell => {
    const list = dated.filter(d => d.type === cell.dataset.type && daysUntil(d.warrantyExpiry) >= 0 && daysUntil(d.warrantyExpiry) <= TL_RANGE).sort(byDays);
    const width = cell.clientWidth;
    const lanes = [];
    list.forEach(dev => {
      cell.insertAdjacentHTML('beforeend', timelineChip(dev));
      const chip = cell.lastElementChild;
      const w = chip.offsetWidth;
      const x = (daysUntil(dev.warrantyExpiry) / TL_RANGE) * width;
      const left = Math.min(Math.max(x - 10, 2), width - w - 2);
      let lane = lanes.findIndex(end => end + 6 <= left);
      if (lane === -1) { lane = lanes.length; lanes.push(0); }
      lanes[lane] = left + w;
      chip.style.left = left + 'px';
      chip.style.top = 10 + lane * LANE + 'px';
    });
    cell.style.minHeight = Math.max(48, 20 + lanes.length * LANE - 6) + 'px';
  });
}

// Tooltip for timeline tags
(() => {
  const host = $('timeline');
  const show = chip => {
    const tip = $('tl-tip');
    const dev = findDevice(Number(chip.dataset.tip));
    if (!tip || !dev) return;
    const w = warrantyState(dev);
    tip.innerHTML = `
      <div class="tt-head">${typeIcon(dev.type)}<span><b>${esc(dev.assetTag)}</b><small>${esc(dev.model || dev.type)}</small></span></div>
      <div class="tt-row"><span>Warranty ends</span><span class="cell-mono">${esc(formatDate(dev.warrantyExpiry))}</span></div>
      <div class="tt-row"><span>Status</span><span class="tt-state ${w.key}">${esc(w.text)}</span></div>
      <p class="tt-hint">Click to open in devices</p>`;
    const h = host.getBoundingClientRect(), c = chip.getBoundingClientRect();
    tip.classList.add('show');
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = c.left - h.left + c.width / 2 - tw / 2;
    left = Math.max(0, Math.min(left, h.width - tw));
    let top = c.top - h.top - th - 8;
    if (top < 0) top = c.bottom - h.top + 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  };
  const hide = () => $('tl-tip')?.classList.remove('show');
  host.addEventListener('pointerover', e => { const c = e.target.closest('.tl-chip'); if (c) show(c); });
  host.addEventListener('pointerout', e => { if (e.target.closest('.tl-chip') && !e.relatedTarget?.closest?.('.tl-chip')) hide(); });
  host.addEventListener('focusin', e => { const c = e.target.closest('.tl-chip'); if (c) show(c); });
  host.addEventListener('focusout', hide);
  host.addEventListener('scroll', hide, true);
})();

// ─── Devices ─────────────────────────────────────
let deviceFilter = '';
let statusFilter = 'all';

function renderDevices(filter = deviceFilter) {
  deviceFilter = filter;
  const tbody = $('device-container');
  const q = filter.trim().toLowerCase();

  const filtered = devices.filter(d =>
    (statusFilter === 'all' || (d.status || 'Active') === statusFilter) &&
    (!q ||
      d.assetTag.toLowerCase().includes(q) ||
      (d.model || '').toLowerCase().includes(q) ||
      d.type.toLowerCase().includes(q))
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr class="table-empty"><td colspan="6">${devices.length ? 'No devices match your search' : 'No devices yet. Add one to get started'}</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(dev => {
    const w = warrantyState(dev);
    const emp = dev.assignedTo ? findEmployee(dev.assignedTo) : null;
    const wClass = w.key === 'danger' ? 'w-danger' : w.key === 'warning' ? 'w-warning' : '';
    return `
      <tr>
        <td class="td-first">${tagHTML(dev.assetTag)}</td>
        <td data-label="Device">${deviceCell(dev)}</td>
        <td data-label="Status">${statusHTML(dev.status)}</td>
        <td data-label="Warranty"><span><span class="cell-main cell-mono">${dev.warrantyExpiry ? esc(formatDate(dev.warrantyExpiry)) : '<span class="muted">Not set</span>'}</span>${dev.warrantyExpiry ? `<span class="cell-sub ${wClass}">${esc(w.text)}</span>` : ''}</span></td>
        <td data-label="Assigned to">${emp
          ? `<span class="person"><span class="avatar">${esc(initials(emp.name))}</span><span><span class="cell-main">${esc(emp.name)}</span><span class="cell-sub">${esc(emp.department || emp.employeeId)}</span></span></span>`
          : '<span class="muted">Not assigned</span>'}</td>
        <td class="td-actions"><div class="cell-actions">
          ${emp
            ? `<button class="btn btn-quiet btn-sm" data-unassign="${dev.id}"><svg class="ico"><use href="#i-unlink"/></svg>Unassign</button>`
            : `<button class="btn btn-quiet btn-sm" data-assign="${dev.id}"><svg class="ico"><use href="#i-link"/></svg>Assign</button>`}
          <button class="icon-btn icon-btn-danger" data-delete-device="${dev.id}" aria-label="Delete ${esc(dev.assetTag)}"><svg class="ico"><use href="#i-trash"/></svg></button>
        </div></td>
      </tr>`;
  }).join('');
}

// ─── Employees ───────────────────────────────────
let employeeFilter = '';

function renderEmployees(filter = employeeFilter) {
  employeeFilter = filter;
  const container = $('employee-container');
  const q = filter.trim().toLowerCase();

  const filtered = employees.filter(e =>
    !q ||
    e.name.toLowerCase().includes(q) ||
    e.employeeId.toLowerCase().includes(q) ||
    (e.department || '').toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    container.innerHTML = `<p class="empty">${employees.length ? 'No employees match your search' : 'No employees yet. Add one to get started'}</p>`;
    return;
  }

  container.innerHTML = filtered.map(emp => {
    const own = devices.filter(d => d.assignedTo === emp.id);
    return `
      <article class="employee-card">
        <div class="ec-head">
          <span class="avatar">${esc(initials(emp.name))}</span>
          <div>
            <p class="ec-name">${esc(emp.name)}</p>
            <p class="ec-role">${esc(emp.role || 'No role set')}</p>
          </div>
          <button class="icon-btn icon-btn-danger" data-delete-employee="${emp.id}" aria-label="Delete ${esc(emp.name)}"><svg class="ico"><use href="#i-trash"/></svg></button>
        </div>
        <dl class="ec-meta">
          <dt>Employee no.</dt><dd class="cell-mono">${esc(emp.employeeId)}</dd>
          <dt>Department</dt><dd>${esc(emp.department || '—')}</dd>
          <dt>Email</dt><dd>${emp.email ? `<a href="mailto:${esc(emp.email)}">${esc(emp.email)}</a>` : '—'}</dd>
        </dl>
        <div class="ec-devices">
          ${own.length ? own.map(d => tagHTML(d.assetTag, 'tag-light')).join('') : '<span class="muted">No devices assigned</span>'}
        </div>
      </article>`;
  }).join('');
}

// ─── Assignments ─────────────────────────────────
function renderAssignments() {
  const tbody = $('assignment-tbody');
  const rows = [...assignments]
    .sort((a, b) => new Date(b.assignedAt) - new Date(a.assignedAt))
    .map(asg => ({ asg, dev: findDevice(asg.deviceId), emp: findEmployee(asg.employeeId) }))
    .filter(r => r.dev && r.emp);

  if (!rows.length) {
    tbody.innerHTML = '<tr class="table-empty"><td colspan="4">No devices are assigned yet. Assign one from the devices list</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(({ asg, dev, emp }) => `
    <tr>
      <td class="td-first"><span class="person">${typeIcon(dev.type)}<span><span class="cell-main">${esc(dev.assetTag)} · ${esc(dev.type)}</span><span class="cell-sub">${esc(dev.model || 'No model')}</span></span></span></td>
      <td data-label="Employee"><span class="person"><span class="avatar">${esc(initials(emp.name))}</span><span><span class="cell-main">${esc(emp.name)}</span><span class="cell-sub cell-mono">${esc(emp.employeeId)}</span></span></span></td>
      <td data-label="Assigned on"><span class="cell-mono">${esc(formatDate(asg.assignedAt))}</span></td>
      <td class="td-actions"><div class="cell-actions">
        <button class="btn btn-quiet btn-sm" data-unassign="${dev.id}"><svg class="ico"><use href="#i-unlink"/></svg>Unassign</button>
      </div></td>
    </tr>`).join('');
}

function renderNavCounts() {
  $('nav-devices').textContent = devices.length;
  $('nav-employees').textContent = employees.length;
  $('nav-assignments').textContent = assignments.length;
}

// ─── Dialogs ─────────────────────────────────────
const assignDialog = $('assign-dialog');
const confirmDialog = $('confirm-dialog');
let assignTarget = null;

document.querySelectorAll('dialog [data-close]').forEach(btn =>
  btn.addEventListener('click', () => btn.closest('dialog').close('')));
document.querySelectorAll('dialog').forEach(d =>
  d.addEventListener('click', e => { if (e.target === d) d.close(''); }));

function confirmAction({ title, text, ok = 'Delete' }) {
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  $('confirm-ok').textContent = ok;
  confirmDialog.returnValue = '';
  confirmDialog.showModal();
  return new Promise(resolve =>
    confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'ok'), { once: true }));
}

// ─── Actions ─────────────────────────────────────
function assignDevice(deviceId) {
  const dev = findDevice(deviceId);
  if (!dev || dev.assignedTo) return;
  assignTarget = dev;

  $('assign-device').innerHTML = `${typeIcon(dev.type)}<span><span class="cell-main">${esc(dev.type)}</span><span class="cell-sub">${esc(dev.model || 'No model')}</span></span>${tagHTML(dev.assetTag)}`;
  const select = $('assign-employee');
  select.innerHTML = employees.length
    ? '<option value="">Choose an employee</option>' + employees.map(e =>
        `<option value="${e.id}">${esc(e.name)} · ${esc(e.employeeId)}${e.department ? ' · ' + esc(e.department) : ''}</option>`).join('')
    : '<option value="">Add an employee first</option>';
  select.disabled = !employees.length;
  assignDialog.querySelector('[type="submit"]').disabled = !employees.length;
  assignDialog.showModal();
}

$('assign-form').addEventListener('submit', e => {
  e.preventDefault();
  const emp = findEmployee(Number($('assign-employee').value));
  if (!emp || !assignTarget) { $('assign-employee').focus(); return; }

  assignments.push({ deviceId: assignTarget.id, employeeId: emp.id, assignedAt: new Date().toISOString() });
  assignTarget.assignedTo = emp.id;
  save();
  renderAll();
  assignDialog.close('ok');
  toast(`${assignTarget.assetTag} assigned to ${emp.name}`);
  assignTarget = null;
});

async function unassignDevice(deviceId) {
  const dev = findDevice(deviceId);
  const emp = dev?.assignedTo ? findEmployee(dev.assignedTo) : null;
  const ok = await confirmAction({
    title: 'Remove assignment?',
    text: `${dev?.assetTag || 'This device'} will no longer be linked to ${emp ? emp.name : 'its employee'}.`,
    ok: 'Unassign'
  });
  if (!ok) return;

  if (dev) dev.assignedTo = null;
  assignments = assignments.filter(a => a.deviceId !== deviceId);
  save();
  renderAll();
  toast(`${dev?.assetTag || 'Device'} unassigned`);
}

async function deleteDevice(id) {
  const dev = findDevice(id);
  const ok = await confirmAction({
    title: `Delete ${dev?.assetTag || 'device'}?`,
    text: 'The device and its assignment will be removed. This cannot be undone.'
  });
  if (!ok) return;
  devices = devices.filter(d => d.id !== id);
  assignments = assignments.filter(a => a.deviceId !== id);
  save();
  renderAll();
  toast(`${dev?.assetTag || 'Device'} deleted`);
}

async function deleteEmployee(id) {
  const emp = findEmployee(id);
  const ok = await confirmAction({
    title: `Delete ${emp?.name || 'employee'}?`,
    text: 'Any devices assigned to them become unassigned. This cannot be undone.'
  });
  if (!ok) return;

  employees = employees.filter(e => e.id !== id);
  assignments = assignments.filter(a => a.employeeId !== id);
  devices.forEach(d => { if (d.assignedTo === id) d.assignedTo = null; });
  save();
  renderAll();
  toast(`${emp?.name || 'Employee'} deleted`);
}

// One listener for every row action
document.addEventListener('click', e => {
  const t = e.target.closest('[data-assign],[data-unassign],[data-delete-device],[data-delete-employee],[data-find],[data-page]');
  if (!t) return;
  if (t.dataset.assign) assignDevice(Number(t.dataset.assign));
  else if (t.dataset.unassign) unassignDevice(Number(t.dataset.unassign));
  else if (t.dataset.deleteDevice) deleteDevice(Number(t.dataset.deleteDevice));
  else if (t.dataset.deleteEmployee) deleteEmployee(Number(t.dataset.deleteEmployee));
  else if (t.dataset.find) {
    closePanel();
    $('device-search').value = t.dataset.find;
    setStatusFilter('all');
    renderDevices(t.dataset.find);
    showPage('devices');
  } else if (t.dataset.page) {
    e.preventDefault();
    showPage(t.dataset.page);
    closeSidebar();
  }
});

// ─── Forms ───────────────────────────────────────
function fail(errorEl, input, msg) {
  $(errorEl).textContent = msg;
  const target = input.closest('.field').querySelector('.sel-trigger') || input;
  target.classList.add('is-invalid');
  target.focus();
  return false;
}

document.querySelectorAll('.form input, .form select').forEach(el =>
  el.addEventListener('input', () => {
    el.closest('.field')?.querySelectorAll('.is-invalid').forEach(x => x.classList.remove('is-invalid'));
    el.closest('form').querySelector('.form-error').textContent = '';
  }));

$('device-form').addEventListener('submit', e => {
  e.preventDefault();
  const tagEl = $('asset-tag'), typeEl = $('device-type');
  const tag = tagEl.value.trim();

  if (!tag) return fail('device-error', tagEl, 'Enter an asset tag or serial number');
  if (devices.some(d => d.assetTag.toLowerCase() === tag.toLowerCase()))
    return fail('device-error', tagEl, `${tag} is already in the list`);
  if (!typeEl.value) return fail('device-error', typeEl, 'Choose a device type');

  const purchase = $('purchase-date').value, warranty = $('warranty-expiry').value;
  if (purchase && warranty && warranty < purchase)
    return fail('device-error', $('warranty-expiry'), 'The warranty cannot end before the purchase date');

  devices.push({
    id: generateId(devices),
    assetTag: tag,
    type: typeEl.value,
    model: $('model').value.trim(),
    purchaseDate: purchase,
    warrantyExpiry: warranty,
    status: $('status').value,
    assignedTo: null
  });

  save();
  renderAll();
  e.target.reset();
  showPage('devices');
  toast(`${tag} added`);
});

$('employee-form').addEventListener('submit', e => {
  e.preventDefault();
  const nameEl = $('emp-name'), idEl = $('emp-id'), emailEl = $('emp-email');
  const name = nameEl.value.trim(), empId = idEl.value.trim();

  if (!name) return fail('employee-error', nameEl, 'Enter the employee’s full name');
  if (!empId) return fail('employee-error', idEl, 'Enter an employee number');
  if (employees.some(x => x.employeeId.toLowerCase() === empId.toLowerCase()))
    return fail('employee-error', idEl, `${empId} is already used`);
  if (emailEl.value && !emailEl.checkValidity())
    return fail('employee-error', emailEl, 'Check the email address');

  employees.push({
    id: generateId(employees),
    name,
    employeeId: empId,
    department: $('emp-dept').value.trim(),
    role: $('emp-role').value.trim(),
    email: emailEl.value.trim()
  });

  save();
  renderAll();
  e.target.reset();
  showPage('employees');
  toast(`${name} added`);
});

// ─── Navigation & Search ─────────────────────────
const PAGES = ['dashboard', 'devices', 'employees', 'assignments', 'add-device', 'add-employee'];

function showPage(pageId) {
  if (!PAGES.includes(pageId)) pageId = 'dashboard';
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === pageId));
  document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === pageId));
  $('page-title').textContent = $(pageId).dataset.title;
  document.title = `${$(pageId).dataset.title} · AssetFlow`;
  if (location.hash !== '#' + pageId) history.replaceState(null, '', '#' + pageId);
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (pageId === 'dashboard') renderTimeline();
  if (pageId === 'add-device') setTimeout(() => $('asset-tag').focus({ preventScroll: true }), 50);
  if (pageId === 'add-employee') setTimeout(() => $('emp-name').focus({ preventScroll: true }), 50);
}

window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));

$('device-search').addEventListener('input', e => renderDevices(e.target.value));
$('employee-search').addEventListener('input', e => renderEmployees(e.target.value));

function setStatusFilter(value) {
  statusFilter = value;
  document.querySelectorAll('#status-filter .chip').forEach(c => c.classList.toggle('is-on', c.dataset.status === value));
}
$('status-filter').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  setStatusFilter(chip.dataset.status);
  renderDevices();
});

// Alerts panel
const panel = $('notification-panel');
function closePanel() { panel.classList.add('hidden'); $('bell').setAttribute('aria-expanded', 'false'); }
$('bell').addEventListener('click', e => {
  e.stopPropagation();
  const open = panel.classList.toggle('hidden') === false;
  $('bell').setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', e => { if (!e.target.closest('#notification-area')) closePanel(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePanel(); closeSidebar(); } });

// Sidebar on small screens
const sidebar = $('sidebar'), overlay = $('overlay');
function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('open'); }
$('hamburger').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('open'); });
overlay.addEventListener('click', closeSidebar);

let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(renderTimeline, 120); });

// ─── Init ────────────────────────────────────────
function renderAll() {
  renderNavCounts();
  renderDashboard();
  renderDevices();
  renderEmployees();
  renderAssignments();
}

renderAll();
showPage(location.hash.slice(1) || 'dashboard');
document.fonts?.ready.then(renderTimeline);
