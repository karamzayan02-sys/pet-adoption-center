// =========================================================
//  manage-pets.js - table from GET /pets, add (POST),
//  edit (GET /pets/:id then PUT) and delete with a confirmation
// =========================================================
const form = document.querySelector('#pet-form');
const formTitle = document.querySelector('#form-title');
const saveBtn = document.querySelector('#save-btn');
const cancelBtn = document.querySelector('#cancel-edit');
const messageBox = document.querySelector('#message');
const tbody = document.querySelector('#pets-body');
const countText = document.querySelector('#pets-count');
const tableSearch = document.querySelector('#table-search');
const preview = document.querySelector('#preview');

const fields = {
  name: document.querySelector('#name'),
  type: document.querySelector('#type'),
  age: document.querySelector('#age'),
  gender: document.querySelector('#gender'),
  image_url: document.querySelector('#image_url'),
  description: document.querySelector('#description')
};
const adoptedBox = document.querySelector('#adopted');

let editingId = null; // null = add mode, a number = edit mode
let allPets = [];

// ---------- Table ----------
async function loadPets() {
  try {
    allPets = await api('/pets');
    renderTable();
  } catch (err) {
    tbody.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

function renderTable() {
  const text = tableSearch.value.trim().toLowerCase();
  const list = allPets.filter((p) => p.name.toLowerCase().includes(text));
  countText.textContent = allPets.length;
  tbody.innerHTML = '';
  if (list.length === 0) {
    const tr = el('tr');
    const td = el('td', 'empty', 'No pets found.');
    td.colSpan = 9;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach((pet) => tbody.appendChild(createRow(pet)));
}

function createRow(pet) {
  const tr = el('tr');
  tr.dataset.id = pet.id;

  const photo = el('td');
  photo.appendChild(petImage(pet.image_url, pet.name, 'thumb'));

  const status = el('td');
  status.appendChild(Number(pet.adopted) ? badge('Adopted', 'adopted') : badge('Available', 'available'));

  const actions = el('td');
  const box = el('div', 'actions');
  const editBtn = el('button', 'btn btn-small', 'Edit');
  const deleteBtn = el('button', 'btn btn-small btn-danger', 'Delete');
  editBtn.type = 'button';
  deleteBtn.type = 'button';
  editBtn.addEventListener('click', () => startEdit(pet.id));
  deleteBtn.addEventListener('click', () => deletePet(pet, tr));
  box.append(editBtn, deleteBtn);
  actions.appendChild(box);

  tr.append(
    el('td', '', '#' + pet.id), photo, el('td', '', pet.name), el('td', '', pet.type),
    el('td', '', formatAge(pet.age)), el('td', '', pet.gender), status, el('td', 'nowrap', '♥ ' + pet.likes), actions
  );
  return tr;
}

// ---------- Delete ----------
async function deletePet(pet, row) {
  const yes = await confirmBox('Delete ' + pet.name + '?', 'This pet and all its adoption requests will be deleted. This cannot be undone.');
  if (!yes) return;
  try {
    await api('/pets/' + pet.id, 'DELETE');
    row.remove(); // the page updates without reloading
    allPets = allPets.filter((p) => p.id !== pet.id);
    countText.textContent = allPets.length;
    if (editingId === pet.id) resetForm();
    showMessage(messageBox, pet.name + ' was deleted successfully.', 'success');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

// ---------- Edit: fill the form from GET /pets/:id ----------
async function startEdit(id) {
  try {
    const pet = await api('/pets/' + id);
    editingId = pet.id;
    fields.name.value = pet.name;
    fields.type.value = pet.type;
    fields.age.value = pet.age;
    fields.gender.value = pet.gender;
    fields.image_url.value = pet.image_url;
    fields.description.value = pet.description || '';
    adoptedBox.checked = Number(pet.adopted) === 1;
    updatePreview();
    clearErrors(form);
    formTitle.textContent = 'Edit pet #' + pet.id + ' – ' + pet.name;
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
  preview.classList.add('hidden');
  formTitle.textContent = 'Add a new pet';
  saveBtn.textContent = 'Add pet';
  cancelBtn.classList.add('hidden');
  form.classList.remove('editing');
}

// ---------- Validation ----------
function validateField(key) {
  const input = fields[key];
  const v = input.value;
  let msg = '';
  if (key === 'name') msg = rules.required(v, 'Name') || rules.minLength(v, 'Name', 2);
  if (key === 'type') msg = v === '' ? 'Please choose a type' : '';
  if (key === 'age') msg = rules.numberRange(v, 'Age', 0, 30);
  if (key === 'gender') msg = v === '' ? 'Please choose a gender' : '';
  if (key === 'image_url') {
    msg = rules.required(v, 'Image link');
    if (!msg && !/^(https?:\/\/|\/)\S+$/.test(v.trim())) msg = 'The link must start with / or http(s)://';
  }
  if (key === 'description') msg = v.trim() !== '' && v.trim().length < 10 ? 'Description must be at least 10 characters (or empty)' : '';
  return setError(input, msg);
}

Object.keys(fields).forEach((key) => {
  fields[key].addEventListener('blur', () => validateField(key));
  fields[key].addEventListener('input', () => {
    if (fields[key].classList.contains('invalid')) validateField(key);
  });
});

function updatePreview() {
  const v = fields.image_url.value.trim();
  if (/^(https?:\/\/|\/)\S+$/.test(v)) {
    preview.src = v;
    preview.classList.remove('hidden');
  } else {
    preview.classList.add('hidden');
  }
}
fields.image_url.addEventListener('input', updatePreview);
preview.addEventListener('error', () => preview.classList.add('hidden'));

// ---------- Save (POST or PUT) ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = Object.keys(fields).map(validateField).every(Boolean);
  if (!ok) {
    showMessage(messageBox, 'Please fix the errors shown in red.', 'error');
    return;
  }
  const data = {
    name: fields.name.value.trim(),
    type: fields.type.value,
    age: Number(fields.age.value),
    gender: fields.gender.value,
    image_url: fields.image_url.value.trim(),
    description: fields.description.value.trim(),
    adopted: adoptedBox.checked
  };
  try {
    if (editingId === null) {
      const result = await api('/pets', 'POST', data);
      showMessage(messageBox, result.pet.name + ' was added successfully (pet #' + result.pet.id + ').', 'success');
    } else {
      const result = await api('/pets/' + editingId, 'PUT', data);
      showMessage(messageBox, result.pet.name + ' was updated successfully.', 'success');
    }
    const savedId = editingId;
    resetForm();
    await loadPets();
    const row = tbody.querySelector('tr[data-id="' + (savedId || allPets[0].id) + '"]');
    if (row) row.classList.add('row-flash');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
});

cancelBtn.addEventListener('click', resetForm);
tableSearch.addEventListener('input', renderTable);

loadPets();
