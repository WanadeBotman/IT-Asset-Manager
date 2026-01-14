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

