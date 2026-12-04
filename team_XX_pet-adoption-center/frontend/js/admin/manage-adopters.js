// =========================================================
//  manage-adopters.js - table from GET /adopters with
//  add (POST), edit (PUT) and delete (DELETE)
// =========================================================
const form = document.querySelector('#adopter-form');
const formTitle = document.querySelector('#form-title');
const saveBtn = document.querySelector('#save-btn');
const cancelBtn = document.querySelector('#cancel-edit');
const messageBox = document.querySelector('#message');
const tbody = document.querySelector('#adopters-body');
const countText = document.querySelector('#adopters-count');
const tableSearch = document.querySelector('#table-search');

const fields = {
  name: document.querySelector('#name'),
  phone: document.querySelector('#phone'),
  address: document.querySelector('#address')
};

let editingId = null;
let allAdopters = [];

async function loadAdopters() {
  try {
    allAdopters = await api('/adopters');
    renderTable();
  } catch (err) {
    tbody.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

function renderTable() {
  const text = tableSearch.value.trim().toLowerCase();
  const list = allAdopters.filter((a) => a.name.toLowerCase().includes(text) || a.phone.includes(text));
  countText.textContent = allAdopters.length;
  tbody.innerHTML = '';
  if (list.length === 0) {
    const tr = el('tr');
    const td = el('td', 'empty', 'No adopters found.');
    td.colSpan = 6;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach((a) => tbody.appendChild(createRow(a)));
}

function createRow(a) {
  const tr = el('tr');
  tr.dataset.id = a.id;
  const actions = el('td');
  const box = el('div', 'actions');
  const editBtn = el('button', 'btn btn-small', 'Edit');
  const deleteBtn = el('button', 'btn btn-small btn-danger', 'Delete');
  editBtn.type = 'button';
  deleteBtn.type = 'button';
  editBtn.addEventListener('click', () => startEdit(a));
  deleteBtn.addEventListener('click', () => deleteAdopter(a, tr));
  box.append(editBtn, deleteBtn);
  actions.appendChild(box);
  tr.append(el('td', '', '#' + a.id), el('td', '', a.name), el('td', '', a.phone), el('td', '', a.address),
    el('td', '', String(a.requests_count)), actions);
  return tr;
}

async function startEdit(a) {
  try {
    const adopter = await api('/adopters/' + a.id);
    editingId = adopter.id;
    fields.name.value = adopter.name;
    fields.phone.value = adopter.phone;
    fields.address.value = adopter.address;
    clearErrors(form);
    formTitle.textContent = 'Edit adopter #' + adopter.id;
    saveBtn.textContent = 'Save changes';
    cancelBtn.classList.remove('hidden');
    form.classList.add('editing');
    form.scrollIntoView({ behavior: 'smooth' });
    hideMessage(messageBox);
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  clearErrors(form);
  formTitle.textContent = 'Add a new adopter';
  saveBtn.textContent = 'Add adopter';
  cancelBtn.classList.add('hidden');
  form.classList.remove('editing');
}

async function deleteAdopter(a, row) {
  const yes = await confirmBox('Delete ' + a.name + '?', 'This adopter and their ' + a.requests_count + ' request(s) will be deleted.');
  if (!yes) return;
  try {
    await api('/adopters/' + a.id, 'DELETE');
    row.remove();
    allAdopters = allAdopters.filter((x) => x.id !== a.id);
    countText.textContent = allAdopters.length;
    if (editingId === a.id) resetForm();
    showMessage(messageBox, a.name + ' was deleted successfully.', 'success');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

function validateField(key) {
  const input = fields[key];
  const v = input.value;
  let msg = '';
  if (key === 'name') msg = rules.required(v, 'Name') || rules.minLength(v, 'Name', 3);
  if (key === 'phone') msg = rules.required(v, 'Phone') || rules.phone(v);
  if (key === 'address') msg = rules.required(v, 'Address') || rules.minLength(v, 'Address', 5);
  return setError(input, msg);
}

Object.keys(fields).forEach((key) => {
  fields[key].addEventListener('blur', () => validateField(key));
  fields[key].addEventListener('input', () => {
    if (fields[key].classList.contains('invalid')) validateField(key);
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = Object.keys(fields).map(validateField).every(Boolean);
  if (!ok) {
    showMessage(messageBox, 'Please fix the errors shown in red.', 'error');
    return;
  }
  const data = {
    name: fields.name.value.trim(),
    phone: fields.phone.value.trim(),
    address: fields.address.value.trim()
  };
  try {
    if (editingId === null) {
      const result = await api('/adopters', 'POST', data);
      showMessage(messageBox, data.name + ' was added successfully (adopter #' + result.id + ').', 'success');
    } else {
      await api('/adopters/' + editingId, 'PUT', data);
      showMessage(messageBox, data.name + ' was updated successfully.', 'success');
    }
    resetForm();
    loadAdopters();
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
});

cancelBtn.addEventListener('click', resetForm);
tableSearch.addEventListener('input', renderTable);

loadAdopters();
