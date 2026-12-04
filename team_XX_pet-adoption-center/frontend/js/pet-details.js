// =========================================================
//  pet-details.js - reads the id from the link (pet.html?id=3)
//  and loads that one pet from GET /pets/:id
// =========================================================
const messageBox = document.querySelector('#message');
const detailsBox = document.querySelector('#details');

async function loadPet() {
  const id = new URLSearchParams(location.search).get('id');
  if (!id || !/^\d+$/.test(id)) {
    showMessage(messageBox, 'No pet was selected. Please choose a pet from the pets page.', 'error');
    return;
  }
  try {
    const pet = await api('/pets/' + id);
    showPet(pet);
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

function showPet(pet) {
  document.title = pet.name + ' | Paws & Homes – Pet Adoption Center';

  document.querySelector('#details-image').appendChild(petImage(pet.image_url, pet.name));
  document.querySelector('#details-name').textContent = pet.name;
  document.querySelector('#details-description').textContent = pet.description || 'No description yet.';
  document.querySelector('#details-type').textContent = pet.type;
  document.querySelector('#details-age').textContent = formatAge(pet.age);
  document.querySelector('#details-gender').textContent = pet.gender;
  document.querySelector('#details-id').textContent = '#' + pet.id;
  document.querySelector('#details-likes').textContent = pet.likes + ' people like ' + pet.name;

  const status = document.querySelector('#details-status');
  const actions = document.querySelector('#details-actions');

  if (Number(pet.adopted) === 1) {
    status.appendChild(badge('Adopted', 'adopted'));
    showMessage(messageBox, pet.name + ' has already been adopted and found a forever home. Look at our other pets!', 'info');
    const back = el('a', 'btn', 'See other pets');
    back.href = 'pets.html';
    actions.appendChild(back);
  } else {
    status.appendChild(badge('Available for adoption', 'available'));
    // "Adopt me" opens the form with this pet already selected
    const adoptBtn = el('a', 'btn btn-accent', 'Adopt me');
    adoptBtn.href = 'adopt.html?pet=' + pet.id;
    const more = el('a', 'btn btn-outline', 'More ' + pet.type.toLowerCase() + 's');
    more.href = 'pets.html?type=' + encodeURIComponent(pet.type);
    actions.append(adoptBtn, more);
  }
  detailsBox.classList.remove('hidden');
}

loadPet();
