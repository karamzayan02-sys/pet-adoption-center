// =========================================================
//  dashboard.js - statistics from GET /stats
//  and the latest 5 requests from GET /requests?limit=5
// =========================================================
const messageBox = document.querySelector('#message');
const latestBody = document.querySelector('#latest-body');

async function loadStats() {
  const stats = await api('/stats');
  document.querySelector('#stat-available').textContent = stats.pets_available;
  document.querySelector('#stat-adopted').textContent = stats.pets_adopted;
  document.querySelector('#stat-pending').textContent = stats.pending_requests;
  document.querySelector('#stat-adopters').textContent = stats.adopters;
  document.querySelector('#stat-total-pets').textContent = stats.total_pets;
  document.querySelector('#stat-total-requests').textContent = stats.total_requests;
  document.querySelector('#stat-unread').textContent = stats.unread_messages;
}

async function loadLatestRequests() {
  const requests = await api('/requests?limit=5');
  latestBody.innerHTML = '';
  if (requests.length === 0) {
    const tr = el('tr');
    const td = el('td', 'empty', 'No requests yet.');
    td.colSpan = 7;
    tr.appendChild(td);
    latestBody.appendChild(tr);
    return;
  }
  requests.forEach((r) => {
    const tr = el('tr');
    const statusCell = el('td');
    statusCell.appendChild(badge(r.status, r.status));
    tr.append(
      el('td', '', '#' + r.id),
      el('td', '', r.pet_name + ' (' + r.pet_type + ')'),
      el('td', '', r.adopter_name),
      el('td', '', r.adopter_phone),
      el('td', '', r.home_type),
      el('td', 'nowrap', formatDate(r.date)),
      statusCell
    );
    latestBody.appendChild(tr);
  });
}

async function loadDashboard() {
  try {
    await Promise.all([loadStats(), loadLatestRequests()]);
    hideMessage(messageBox);
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

document.querySelector('#refresh-btn').addEventListener('click', loadDashboard);
loadDashboard();
