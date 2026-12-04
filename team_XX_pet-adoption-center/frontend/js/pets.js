// =========================================================
//  pets.js - Pets page: all pets from GET /pets as cards,
//  filter by type, age and gender, and search while typing
// =========================================================
const petsBox = document.querySelector('#pets');
const messageBox = document.querySelector('#message');
const countText = document.querySelector('#result-count');
const searchInput = document.querySelector('#search');
const typeSelect = document.querySelector('#type');
const ageSelect = document.querySelector('#age');
const genderSelect = document.querySelector('#gender');
const filtersForm = document.querySelector('#filters');

let allPets = []; // filled from the API

async function loadPets() {
  try {
    allPets = await api('/pets?available=1'); // adopted pets are hidden from the user side
    // the type can come from the link, for example pets.html?type=Cat
    const typeFromLink = new URLSearchParams(location.search).get('type');
    if (typeFromLink) typeSelect.value = typeFromLink;
    showPets();
  } catch (err) {
    petsBox.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

function matchesAge(age, group) {
  if (group === 'baby') return age < 2;
  if (group === 'adult') return age >= 2 && age <= 6;
  if (group === 'senior') return age >= 7;
  return true;
}

function showPets() {
  const text = searchInput.value.trim().toLowerCase();
  const type = typeSelect.value;
  const ageGroup = ageSelect.value;
  const gender = genderSelect.value;

  const result = allPets.filter((pet) =>
    pet.name.toLowerCase().includes(text) &&
    (type === '' || pet.type === type) &&
    (gender === '' || pet.gender === gender) &&
    matchesAge(Number(pet.age), ageGroup)
  );

  petsBox.innerHTML = '';
  countText.textContent = result.length + ' of ' + allPets.length + ' pets shown';
  if (result.length === 0) {
    petsBox.appendChild(el('p', 'empty', 'No pets match your search. Try other filters.'));
    return;
  }
  result.forEach((pet) => petsBox.appendChild(createPetCard(pet)));
}

// search while typing + filters
searchInput.addEventListener('input', showPets);
[typeSelect, ageSelect, genderSelect].forEach((s) => s.addEventListener('change', showPets));
filtersForm.addEventListener('submit', (e) => e.preventDefault());
filtersForm.addEventListener('reset', () => setTimeout(showPets, 0));

loadPets();
