// =========================================================
//  my-requests.js - the user follows their requests
//  GET /requests?search=  and cancel with PATCH /requests/:id/status
// =========================================================
const form = document.querySelector('#search-form');
const searchInput = document.querySelector('#search');
const messageBox = document.querySelector('#message');
const results = document.querySelector('#results');
const tbody = document.querySelector('#requests-body');

function validateSearch() {
  const v = searchInput.value.trim();
  let msg = rules.required(v, 'Phone number');
  if (!msg && /^\d+$/.test(v)) msg = rules.phone(v);          // digits -> must be a valid phone
  else if (!msg && v.length < 3) msg = 'Enter at least 3 letters of your name';
  return setError(searchInput, msg);
}

async function loadRequests() {
  const search = searchInput.value.trim();
  try {
    const requests = await api('/requests?search=' + encodeURIComponent(search));
    tbody.innerHTML = '';
    if (requests.length === 0) {
      results.classList.add('hidden');
      showMessage(messageBox, 'No requests were found for "' + search + '". Check the phone number you used in the form.', 'info');
      return;
    }
    showMessage(messageBox, requests.length + ' request(s) found.', 'success');
    requests.forEach((r) => tbody.appendChild(createRow(r)));
    results.classList.remove('hidden');
  } catch (err) {
    results.classList.add('hidden');
    showMessage(messageBox, err.message, 'error');
  }
}

function createRow(r) {
  const tr = el('tr');
  const petCell = el('td');
  const petLink = el('a', '', r.pet_name + ' (' + r.pet_type + ')');
  petLink.href = 'pet.html?id=' + r.pet_id;
  petCell.appendChild(petLink);

  const statusCell = el('td');
  statusCell.appendChild(badge(r.status, r.status));

  const actionCell = el('td');
  fillAction(actionCell, statusCell, r);

  tr.append(el('td', '', '#' + r.id), petCell, el('td', '', r.home_type), el('td', '', formatDate(r.date)), statusCell, actionCell);
  return tr;
}

// A cancel button is shown only while the request can still be cancelled (pending)
function fillAction(actionCell, statusCell, r) {
  actionCell.innerHTML = '';
  if (r.status !== 'pending') {
    actionCell.appendChild(el('span', 'hint', r.status === 'approved' ? 'Congratulations!' : '—'));
    return;
  }
  const btn = el('button', 'btn btn-small btn-danger', 'Cancel');
  btn.type = 'button';
  btn.addEventListener('click', async () => {
    const yes = await confirmBox('Cancel request #' + r.id + '?', 'Your adoption request for ' + r.pet_name + ' will be cancelled.');
    if (!yes) return;
    try {
      const result = await api('/requests/' + r.id + '/status', 'PATCH', { status: 'cancelled' });
      r.status = result.request.status;
      statusCell.innerHTML = '';
      statusCell.appendChild(badge(r.status, r.status));
      fillAction(actionCell, statusCell, r);
      showMessage(messageBox, 'Request #' + r.id + ' was cancelled.', 'success');
    } catch (err) {
      showMessage(messageBox, err.message, 'error');
    }
  });
  actionCell.appendChild(btn);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateSearch()) {
    results.classList.add('hidden');
    hideMessage(messageBox);
    return;
  }
  localStorage.setItem('myPhone', searchInput.value.trim());
  loadRequests();
});

searchInput.addEventListener('input', () => {
  if (searchInput.classList.contains('invalid')) validateSearch();
});

// remember the last phone the visitor searched with
const saved = localStorage.getItem('myPhone');
if (saved) {
  searchInput.value = saved;
  loadRequests();
}
