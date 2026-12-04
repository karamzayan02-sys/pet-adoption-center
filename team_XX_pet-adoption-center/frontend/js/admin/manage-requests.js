// =========================================================
//  manage-requests.js - all requests with a filter by status,
//  change the status (PATCH /requests/:id/status) and delete
//  Extra admin feature: approving a request marks the pet as adopted
// =========================================================
const messageBox = document.querySelector('#message');
const tbody = document.querySelector('#requests-body');
const statusFilter = document.querySelector('#status-filter');
const countText = document.querySelector('#requests-count');

const STATUSES = ['pending', 'approved', 'rejected', 'cancelled'];

async function loadRequests() {
  const status = statusFilter.value;
  try {
    const requests = await api('/requests' + (status ? '?status=' + status : ''));
    countText.textContent = requests.length;
    tbody.innerHTML = '';
    if (requests.length === 0) {
      const tr = el('tr');
      const td = el('td', 'empty', 'No requests with this status.');
      td.colSpan = 10;
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }
    requests.forEach((r) => tbody.appendChild(createRow(r)));
  } catch (err) {
    tbody.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

function createRow(r) {
  const tr = el('tr');
  tr.dataset.id = r.id;
  if (r.status === 'pending') tr.classList.add('row-pending');

  const statusCell = el('td');
  statusCell.appendChild(badge(r.status, r.status));

  const actions = el('td');
  const box = el('div', 'actions');

  // Quick buttons for pending requests
  if (r.status === 'pending') {
    const approveBtn = el('button', 'btn btn-small', 'Approve');
    const rejectBtn = el('button', 'btn btn-small btn-gray', 'Reject');
    approveBtn.type = 'button';
    rejectBtn.type = 'button';
    approveBtn.addEventListener('click', () => changeStatus(r, 'approved'));
    rejectBtn.addEventListener('click', () => changeStatus(r, 'rejected'));
    box.append(approveBtn, rejectBtn);
  }

  // A select to change to any status
  const select = el('select', 'status-select');
  select.title = 'Change status';
  STATUSES.forEach((s) => select.appendChild(new Option(s.charAt(0).toUpperCase() + s.slice(1), s)));
  select.value = r.status;
  select.addEventListener('change', () => changeStatus(r, select.value));

  const deleteBtn = el('button', 'btn btn-small btn-danger', 'Delete');
  deleteBtn.type = 'button';
  deleteBtn.addEventListener('click', () => deleteRequest(r, tr));
  box.append(select, deleteBtn);
  actions.appendChild(box);

  tr.append(
    el('td', '', '#' + r.id),
    el('td', '', r.pet_name + ' (' + r.pet_type + ')'),
    el('td', '', r.adopter_name),
    el('td', '', r.adopter_phone),
    el('td', '', r.adopter_address),
    el('td', '', r.home_type),
    el('td', 'reason-cell', r.reason),
    el('td', 'nowrap', formatDate(r.date)),
    statusCell,
    actions
  );
  return tr;
}

async function changeStatus(r, status) {
  if (status === r.status) return;
  try {
    await api('/requests/' + r.id + '/status', 'PATCH', { status });
    let text = 'Request #' + r.id + ' is now ' + status + '.';
    if (status === 'approved') {
      text += ' ' + r.pet_name + ' is marked as adopted and hidden from the user side. Other pending requests for ' + r.pet_name + ' were rejected.';
    } else if (r.status === 'approved') {
      text += ' ' + r.pet_name + ' is available again on the user side.';
    }
    showMessage(messageBox, text, 'success');
    // reload the table: approving can also change other requests of the same pet
    await loadRequests();
    const row = tbody.querySelector('tr[data-id="' + r.id + '"]');
    if (row) row.classList.add('row-flash');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
    loadRequests();
  }
}

async function deleteRequest(r, row) {
  const yes = await confirmBox('Delete request #' + r.id + '?', 'The request of ' + r.adopter_name + ' for ' + r.pet_name + ' will be deleted.');
  if (!yes) return;
  try {
    await api('/requests/' + r.id, 'DELETE');
    row.remove();
    countText.textContent = Number(countText.textContent) - 1;
    showMessage(messageBox, 'Request #' + r.id + ' was deleted successfully.', 'success');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

statusFilter.addEventListener('change', () => {
  hideMessage(messageBox);
  loadRequests();
});

loadRequests();
