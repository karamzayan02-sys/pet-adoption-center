// =========================================================
//  adopt.js - "Adopt me" form: validation + POST /requests
// =========================================================
const form = document.querySelector('#adopt-form');
const messageBox = document.querySelector('#message');
const petSelect = document.querySelector('#pet');
const reasonInput = document.querySelector('#reason');
const reasonCount = document.querySelector('#reason-count');
const selectedBox = document.querySelector('#selected-pet');
const submitBtn = document.querySelector('#submit-btn');

const fields = {
  name: document.querySelector('#name'),
  phone: document.querySelector('#phone'),
  address: document.querySelector('#address'),
  pet: petSelect,
  home_type: document.querySelector('#home_type'),
  reason: reasonInput
};

let pets = [];

// Fill the pet list from the API (available pets only)
async function loadPets() {
  try {
    pets = await api('/pets?available=1');
    petSelect.innerHTML = '';
    petSelect.appendChild(new Option('Choose a pet', ''));
    pets.forEach((pet) => petSelect.appendChild(new Option(pet.name + ' (' + pet.type + ', ' + formatAge(pet.age) + ')', pet.id)));

    // the pet chosen on the details page: adopt.html?pet=3
    const chosen = new URLSearchParams(location.search).get('pet');
    if (chosen) {
      if (pets.some((p) => String(p.id) === chosen)) {
        petSelect.value = chosen;
      } else {
        showMessage(messageBox, 'This pet is not available for adoption any more. Please choose another pet.', 'error');
      }
    }
    showSelectedPet();
  } catch (err) {
    petSelect.innerHTML = '';
    petSelect.appendChild(new Option('Could not load pets', ''));
    showMessage(messageBox, err.message, 'error');
  }
}

function showSelectedPet() {
  const pet = pets.find((p) => String(p.id) === petSelect.value);
  selectedBox.innerHTML = '';
  if (!pet) {
    selectedBox.appendChild(el('p', 'hint', 'Choose a pet from the list to see it here.'));
    return;
  }
  const box = el('div', 'selected-pet');
  const text = el('div');
  text.append(el('h4', '', pet.name), el('p', 'hint', pet.type + ' · ' + formatAge(pet.age) + ' · ' + pet.gender));
  box.append(petImage(pet.image_url, pet.name), text);
  selectedBox.appendChild(box);
}

// Each field and its rules
function validateField(key) {
  const input = fields[key];
  const v = input.value;
  let msg = '';
  if (key === 'name') msg = rules.required(v, 'Name') || rules.minLength(v, 'Name', 3);
  if (key === 'phone') msg = rules.required(v, 'Phone') || rules.phone(v);
  if (key === 'address') msg = rules.required(v, 'Address') || rules.minLength(v, 'Address', 5);
  if (key === 'pet') msg = v === '' ? 'Please choose a pet' : '';
  if (key === 'home_type') msg = v === '' ? 'Please choose your home type' : '';
  if (key === 'reason') msg = rules.required(v, 'Reason') || rules.minLength(v, 'Reason', 20);
  return setError(input, msg);
}

function validateForm() {
  let ok = true;
  Object.keys(fields).forEach((key) => {
    if (!validateField(key)) ok = false;
  });
  return ok;
}

// check a field again when the user leaves it or fixes it
Object.keys(fields).forEach((key) => {
  fields[key].addEventListener('blur', () => validateField(key));
  fields[key].addEventListener('input', () => {
    if (fields[key].classList.contains('invalid')) validateField(key);
  });
});

petSelect.addEventListener('change', showSelectedPet);

// live character counter for the reason
reasonInput.addEventListener('input', () => {
  const n = reasonInput.value.trim().length;
  reasonCount.textContent = n + ' / 20 characters minimum';
  reasonCount.classList.toggle('count-warning', n > 0 && n < 20);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage(messageBox);
  if (!validateForm()) {
    showMessage(messageBox, 'Please fix the errors shown in red.', 'error');
    return;
  }
  const data = {
    name: fields.name.value.trim(),
    phone: fields.phone.value.trim(),
    address: fields.address.value.trim(),
    pet_id: Number(petSelect.value),
    home_type: fields.home_type.value,
    reason: reasonInput.value.trim()
  };
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  try {
    const result = await api('/requests', 'POST', data);
    const petName = petSelect.options[petSelect.selectedIndex].text.split(' (')[0];
    showMessage(messageBox, 'Your request was sent successfully! Your request number is #' + result.id +
      ' for ' + petName + '. Use your phone number in "My requests" to follow its status.', 'success');
    form.reset(); // the reset event also clears the errors and the counter
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send adoption request';
  }
});

form.addEventListener('reset', () => {
  clearErrors(form);
  reasonCount.textContent = '0 / 20 characters minimum';
  reasonCount.classList.remove('count-warning');
  setTimeout(showSelectedPet, 0);
});

loadPets();
