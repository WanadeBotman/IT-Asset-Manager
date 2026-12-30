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

function findDevice(id)    { return devices.find(d => d.id === id); }
function findEmployee(id)  { return employees.find(e => e.id === id); }

function generateId(arr) {
  return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1;
}

function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// ─── Notification System ─────────────────────────
function updateNotifications() {
  const today = new Date();
  const soon  = new Date(today);
  soon.setDate(today.getDate() + 30);

  const expiring = devices.filter(d => {
    if (!d.warrantyExpiry) return false;
    const exp = new Date(d.warrantyExpiry);
    return exp <= soon && exp >= today;
  });

  const expired = devices.filter(d => {
    if (!d.warrantyExpiry) return false;
    return new Date(d.warrantyExpiry) < today;
  });

  const count = expiring.length + expired.length;
  document.getElementById('notification-count').textContent = count;

  const panel = document.getElementById('notification-panel');
  panel.innerHTML = '';

  if (count === 0) {
    panel.innerHTML = '<div class="notification-item">No active alerts</div>';
  } else {
    [...expiring, ...expired].forEach(dev => {
      const days = daysUntil(dev.warrantyExpiry);
      const msg = days <= 0
        ? `Warranty EXPIRED (${Math.abs(days)} days ago)`
        : `Warranty expires in ${days} days`;
      const cls = days <= 0 ? 'danger' : 'warning';

      const item = document.createElement('div');
      item.className = `notification-item ${cls}`;
      item.innerHTML = `
        <strong>${dev.assetTag} – ${dev.type}</strong><br>
        ${msg}
      `;
      panel.appendChild(item);
    });
  }
}

// ─── Rendering ───────────────────────────────────
function renderDevices(filter = '') {
  const container = document.getElementById('device-container');
  container.innerHTML = '';

  const filtered = devices.filter(d =>
    d.assetTag.toLowerCase().includes(filter) ||
    (d.model||'').toLowerCase().includes(filter) ||
    d.type.toLowerCase().includes(filter)
  );

  if (filtered.length === 0) {
    container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#718096">No devices found</p>';
    return;
  }

  filtered.forEach(dev => {
    const card = document.createElement('div');
    card.className = 'device-card';
    card.innerHTML = `
      <div class="card-title">${dev.assetTag}</div>
      <div class="card-meta">
        <strong>${dev.type}</strong><br>
        ${dev.model ? dev.model + '<br>' : ''}
        ${dev.status ? `<span class="status-badge status-${dev.status.toLowerCase()}">${dev.status}</span>` : ''}
      </div>
      <div style="margin-top:1rem;display:flex;gap:0.6rem">
        <button class="btn" onclick="assignDevice(${dev.id})" ${dev.assignedTo ? 'disabled' : ''}>
          Assign
        </button>
        <button class="btn" style="background:#e53e3e;color:white" onclick="deleteDevice(${dev.id})">
          Delete
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderEmployees(filter = '') {
  const container = document.getElementById('employee-container');
  container.innerHTML = '';

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(filter) ||
    e.employeeId.toLowerCase().includes(filter) ||
    (e.department||'').toLowerCase().includes(filter)
  );

  if (filtered.length === 0) {
    container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#718096">No employees found</p>';
    return;
  }

  filtered.forEach(emp => {
    const card = document.createElement('div');
    card.className = 'employee-card';
    card.innerHTML = `
      <div class="card-title">${emp.name}</div>
      <div class="card-meta">
        <strong>ID:</strong> ${emp.employeeId}<br>
        ${emp.department ? `<strong>Dept:</strong> ${emp.department}<br>` : ''}
        ${emp.role      ? `<strong>Role:</strong> ${emp.role}<br>` : ''}
        ${emp.email     ? `<strong>Email:</strong> ${emp.email}` : ''}
      </div>
      <div style="margin-top:1rem">
        <button class="btn" style="background:#e53e3e;color:white" onclick="deleteEmployee(${emp.id})">
          Delete
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderAssignments() {
  const tbody = document.getElementById('assignment-tbody');
  tbody.innerHTML = '';

  assignments.forEach(asg => {
    const dev = findDevice(asg.deviceId);
    const emp = findEmployee(asg.employeeId);

    if (!dev || !emp) return;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${dev.assetTag} – ${dev.type}</td>
      <td>${emp.name} (${emp.employeeId})</td>
      <td>${new Date(asg.assignedAt).toLocaleDateString()}</td>
      <td>
        <button class="btn" style="background:#e53e3e;color:white;font-size:0.85rem;padding:0.5rem 0.9rem"
          onclick="unassignDevice(${asg.deviceId})">
          Unassign
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderDashboard() {
  document.getElementById('stat-total').textContent    = devices.length;
  document.getElementById('stat-assigned').textContent = assignments.length;

  const today = new Date();
  const soon  = new Date(today); soon.setDate(today.getDate() + 30);

  const expiring = devices.filter(d => {
    if (!d.warrantyExpiry) return false;
    const exp = new Date(d.warrantyExpiry);
    return exp <= soon && exp >= today;
  }).length;

  const expired = devices.filter(d => {
    if (!d.warrantyExpiry) return false;
    return new Date(d.warrantyExpiry) < today;
  }).length;

  // Warranty alerts: expired first, then those running out soonest
  const alerts = devices
    .filter(d => d.warrantyExpiry && new Date(d.warrantyExpiry) <= soon)
    .sort((a, b) => new Date(a.warrantyExpiry) - new Date(b.warrantyExpiry));
  const list = document.getElementById('alert-list');
  list.innerHTML = '';
  if (alerts.length === 0) {
    list.innerHTML = '<div class="alert-item">No warranties expire in the next 30 days</div>';
  }
  alerts.forEach(dev => {
    const days = daysUntil(dev.warrantyExpiry);
    const item = document.createElement('div');
    item.className = `alert-item ${days <= 0 ? 'danger' : 'warning'}`;
    item.innerHTML = `
      <div><strong>${dev.assetTag}</strong> · ${dev.type}${dev.model ? ' · ' + dev.model : ''}</div>
      <span>${days <= 0 ? `Expired ${Math.abs(days)} days ago` : `Expires in ${days} days`}</span>
    `;
    list.appendChild(item);
  });

  document.getElementById('stat-expiring').textContent = expiring;
  document.getElementById('stat-expired').textContent  = expired;

  updateNotifications();
}

// ─── Actions ─────────────────────────────────────
function assignDevice(deviceId) {
  const dev = findDevice(deviceId);
  if (!dev || dev.assignedTo) return;

  const empId = prompt("Enter Employee ID to assign:");
  if (!empId) return;

  const emp = employees.find(e => e.employeeId === empId.trim());
  if (!emp) {
    alert("Employee not found.");
    return;
  }

  assignments.push({
    deviceId: deviceId,
    employeeId: emp.id,
    assignedAt: new Date().toISOString()
  });

  dev.assignedTo = emp.id;
  save();
  renderAll();
  alert(`Device assigned to ${emp.name}`);
}

function unassignDevice(deviceId) {
  if (!confirm("Remove assignment?")) return;

  const dev = findDevice(deviceId);
  if (dev) dev.assignedTo = null;

  assignments = assignments.filter(a => a.deviceId !== deviceId);
  save();
  renderAll();
}

function deleteDevice(id) {
  if (!confirm("Delete this device?")) return;
  devices = devices.filter(d => d.id !== id);
  assignments = assignments.filter(a => a.deviceId !== id);
  save();
  renderAll();
}

function deleteEmployee(id) {
  if (!confirm("Delete this employee? Assignments will be removed.")) return;

  employees = employees.filter(e => e.id !== id);
  assignments = assignments.filter(a => a.employeeId !== id);

  // Clean up device assignments
  devices.forEach(d => {
    if (d.assignedTo === id) d.assignedTo = null;
  });

  save();
  renderAll();
}

// ─── Forms ───────────────────────────────────────
document.getElementById('device-form').addEventListener('submit', e => {
  e.preventDefault();

  const newDevice = {
    id: generateId(devices),
    assetTag:     document.getElementById('asset-tag').value.trim(),
    type:         document.getElementById('device-type').value,
    model:        document.getElementById('model').value.trim(),
    purchaseDate: document.getElementById('purchase-date').value,
    warrantyExpiry: document.getElementById('warranty-expiry').value,
    status:       document.getElementById('status').value,
    assignedTo:   null
  };

  devices.push(newDevice);
  save();
  renderAll();
  e.target.reset();
  showPage('devices');
});

document.getElementById('employee-form').addEventListener('submit', e => {
  e.preventDefault();

  const newEmp = {
    id: generateId(employees),
    name:        document.getElementById('emp-name').value.trim(),
    employeeId:  document.getElementById('emp-id').value.trim(),
    department:  document.getElementById('emp-dept').value.trim(),
    role:        document.getElementById('emp-role').value.trim(),
    email:       document.getElementById('emp-email').value.trim()
  };

  employees.push(newEmp);
  save();
  renderAll();
  e.target.reset();
  showPage('employees');
});

// ─── Navigation & Search ─────────────────────────
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
  document.querySelector(`a[href="#${pageId}"]`)?.classList.add('active');
}

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = e.target.getAttribute('href').substring(1);
    showPage(page);
    // Close sidebar on mobile after navigation
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
});

document.getElementById('device-search').addEventListener('input', e => {
  renderDevices(e.target.value.toLowerCase());
});

document.getElementById('employee-search').addEventListener('input', e => {
  renderEmployees(e.target.value.toLowerCase());
});

document.getElementById('bell').addEventListener('click', () => {
  const panel = document.getElementById('notification-panel');
  panel.classList.toggle('hidden');
});

// Hamburger Menu Toggle
document.getElementById('hamburger').addEventListener('click', () => {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
});

// Close sidebar when clicking overlay
document.querySelector('.sidebar-overlay').addEventListener('click', () => {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
});

// ─── Init ────────────────────────────────────────
function renderAll() {
  renderDashboard();
  renderDevices();
  renderEmployees();
  renderAssignments();
}

renderAll();
showPage('dashboard');

