// admin.js - Fee Rules Manager

const loginScreen = document.getElementById('login-screen');
const adminApp = document.getElementById('admin-app');
const passwordInput = document.getElementById('password-input');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const tablesContainer = document.getElementById('tables-container');
const addRowBtn = document.getElementById('add-row-btn');
const toastEl = document.getElementById('toast');

let adminKey = sessionStorage.getItem('admin-key') || '';
let rules = [];

// ---------- AUTH ----------
async function tryLogin(password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  if (res.ok) {
    adminKey = password;
    sessionStorage.setItem('admin-key', password);
    showApp();
  } else {
    const data = await res.json().catch(() => ({}));
    loginError.textContent = data.error || 'Login failed';
    loginError.style.display = 'block';
  }
}

loginBtn.addEventListener('click', () => tryLogin(passwordInput.value));
passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(passwordInput.value); });

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('admin-key');
  adminKey = '';
  adminApp.style.display = 'none';
  loginScreen.style.display = 'flex';
});

function showApp() {
  loginScreen.style.display = 'none';
  adminApp.style.display = 'block';
  loadRules();
}

// ---------- API HELPERS ----------
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey, ...(options.headers || {}) }
  });
  if (res.status === 401) {
    sessionStorage.removeItem('admin-key');
    adminApp.style.display = 'none';
    loginScreen.style.display = 'flex';
    loginError.textContent = 'Session expired, please log in again.';
    loginError.style.display = 'block';
    throw new Error('Unauthorized');
  }
  return res;
}

function showToast(msg, isError = false) {
  toastEl.textContent = msg;
  toastEl.className = 'toast show' + (isError ? ' error' : '');
  setTimeout(() => { toastEl.className = 'toast'; }, 2200);
}

// ---------- LOAD & RENDER ----------
async function loadRules() {
  try {
    const res = await apiFetch('/api/admin/fee-rules');
    rules = await res.json();
    renderTables();
  } catch (err) {
    console.error(err);
  }
}

function renderTables() {
  tablesContainer.innerHTML = '';
  const groups = {};
  rules.forEach(r => {
    const key = `${r.transaction_type}${r.sub_type ? ' — ' + r.sub_type : ''}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(r);
  });

  Object.keys(groups).forEach(groupKey => {
    const title = document.createElement('div');
    title.className = 'group-title';
    title.textContent = groupKey.toUpperCase();
    tablesContainer.appendChild(title);

    const table = document.createElement('table');
    table.innerHTML = `
      <thead>
        <tr>
          <th>Fee Name</th>
          <th>Payer Role</th>
          <th>Calc Type</th>
          <th>Rate Filer %</th>
          <th>Rate Non-Filer %</th>
          <th>Flat Amount</th>
          <th>Min Amount</th>
          <th>Exempt</th>
          <th>Property</th>
          <th></th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');
    groups[groupKey].forEach(rule => tbody.appendChild(buildRow(rule)));
    tablesContainer.appendChild(table);
  });
}

function buildRow(rule) {
  const tr = document.createElement('tr');
  tr.dataset.id = rule.id;

  tr.innerHTML = `
    <td><input class="cell" data-field="fee_name" value="${esc(rule.fee_name)}"></td>
    <td>
      <select class="cell" data-field="payer_role">
        ${['buyer','seller','donee','donor','attorney','principal'].map(r =>
          `<option value="${r}" ${rule.payer_role === r ? 'selected' : ''}>${r}</option>`).join('')}
      </select>
    </td>
    <td>
      <select class="cell" data-field="calc_type">
        ${['percentage','flat','min_flat'].map(c =>
          `<option value="${c}" ${rule.calc_type === c ? 'selected' : ''}>${c}</option>`).join('')}
      </select>
    </td>
    <td><input class="cell" type="number" step="0.001" data-field="rate_filer" value="${rule.rate_filer ?? ''}"></td>
    <td><input class="cell" type="number" step="0.001" data-field="rate_non_filer" value="${rule.rate_non_filer ?? ''}"></td>
    <td><input class="cell" type="number" step="1" data-field="flat_amount" value="${rule.flat_amount ?? ''}"></td>
    <td><input class="cell" type="number" step="1" data-field="min_amount" value="${rule.min_amount ?? ''}"></td>
    <td class="exempt-checkbox"><input type="checkbox" data-field="is_exempt" ${rule.is_exempt ? 'checked' : ''}></td>
    <td>
      <select class="cell" data-field="property_type">
        <option value="" ${!rule.property_type ? 'selected' : ''}>Any</option>
        <option value="plot" ${rule.property_type === 'plot' ? 'selected' : ''}>Plot</option>
        <option value="building" ${rule.property_type === 'building' ? 'selected' : ''}>Building</option>
        <option value="land" ${rule.property_type === 'land' ? 'selected' : ''}>Land</option>
      </select>
    </td>
    <td>
      <div class="row-actions">
        <button class="btn-save">Save</button>
        <button class="btn-delete">Delete</button>
      </div>
    </td>
  `;

  tr.querySelector('.btn-save').addEventListener('click', () => saveRow(tr, rule));
  tr.querySelector('.btn-delete').addEventListener('click', () => deleteRow(rule.id));

  return tr;
}

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML.replace(/"/g, '&quot;');
}

// ---------- SAVE / DELETE / ADD ----------
async function saveRow(tr, originalRule) {
  const get = field => tr.querySelector(`[data-field="${field}"]`);
  const payload = {
    transaction_type: originalRule.transaction_type,
    sub_type: originalRule.sub_type,
    property_type: get('property_type').value || null,
    fee_name: get('fee_name').value,
    payer_role: get('payer_role').value,
    calc_type: get('calc_type').value,
    rate_filer: get('rate_filer').value === '' ? null : Number(get('rate_filer').value),
    rate_non_filer: get('rate_non_filer').value === '' ? null : Number(get('rate_non_filer').value),
    flat_amount: get('flat_amount').value === '' ? null : Number(get('flat_amount').value),
    min_amount: get('min_amount').value === '' ? null : Number(get('min_amount').value),
    is_exempt: get('is_exempt').checked,
    condition_notes: originalRule.condition_notes
  };

  try {
    const res = await apiFetch(`/api/admin/fee-rules/${originalRule.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (res.ok) showToast('Saved');
    else showToast('Save failed', true);
  } catch (err) {
    console.error(err);
  }
}

async function deleteRow(id) {
  if (!confirm('Delete this fee rule? This cannot be undone.')) return;
  try {
    const res = await apiFetch(`/api/admin/fee-rules/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Deleted');
      loadRules();
    } else {
      showToast('Delete failed', true);
    }
  } catch (err) {
    console.error(err);
  }
}

addRowBtn.addEventListener('click', async () => {
  const transaction_type = prompt('Transaction type (sale / gift / poa):', 'sale');
  if (!transaction_type) return;
  const sub_type = prompt('Sub type (heir / non_heir / tamleek) — leave blank if not applicable:', '') || null;
  const fee_name = prompt('Fee name:', 'New Fee') || 'New Fee';
  const payer_role = prompt('Payer role (buyer/seller/donee/donor/attorney/principal):', 'buyer') || 'buyer';

  try {
    const res = await apiFetch('/api/admin/fee-rules', {
      method: 'POST',
      body: JSON.stringify({
        transaction_type, sub_type, property_type: null, fee_name, payer_role,
        calc_type: 'flat', rate_filer: null, rate_non_filer: null,
        flat_amount: 0, min_amount: null, is_exempt: false, condition_notes: null
      })
    });
    if (res.ok) {
      showToast('New rule added');
      loadRules();
    } else {
      showToast('Failed to add rule', true);
    }
  } catch (err) {
    console.error(err);
  }
});

// ---------- INIT ----------
if (adminKey) {
  showApp();
}
