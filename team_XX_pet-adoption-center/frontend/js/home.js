// =========================================================
//  home.js - Home page: the latest 3 pets from GET /pets
// =========================================================
const latestBox = document.querySelector('#latest-pets');
const messageBox = document.querySelector('#message');

async function loadLatestPets() {
  try {
    const pets = await api('/pets?available=1'); // newest first
    latestBox.innerHTML = '';
    if (pets.length === 0) {
      latestBox.appendChild(el('p', 'empty', 'No pets are available right now. Please check again soon.'));
      return;
    }
    pets.slice(0, 3).forEach((pet) => latestBox.appendChild(createPetCard(pet)));
  } catch (err) {
    latestBox.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

loadLatestPets();
