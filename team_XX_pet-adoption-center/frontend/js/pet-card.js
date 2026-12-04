// =========================================================
//  pet-card.js - builds one pet card (used on Home and Pets)
//  Extra user feature: like button with a counter on each card
// =========================================================

// The ids of the pets this visitor already liked are kept in localStorage
function getLikedPets() {
  return JSON.parse(localStorage.getItem('likedPets') || '[]');
}

function createPetCard(pet) {
  const card = el('article', 'card');

  const imageBox = el('a', 'card-image');
  imageBox.href = 'pet.html?id=' + pet.id;
  imageBox.appendChild(petImage(pet.image_url, pet.name));

  const body = el('div', 'card-body');
  const top = el('div', 'card-top');
  top.append(el('h3', '', pet.name), badge(pet.type, 'available'));

  const info = el('ul', 'card-info');
  info.append(el('li', '', formatAge(pet.age)), el('li', '', pet.gender));

  const actions = el('div', 'card-actions');
  const details = el('a', 'btn btn-small', 'View details');
  details.href = 'pet.html?id=' + pet.id;
  actions.append(createLikeButton(pet), details);

  body.append(top, info, actions);
  card.append(imageBox, body);
  return card;
}

function createLikeButton(pet) {
  const btn = el('button', 'like-btn');
  btn.type = 'button';
  btn.title = 'Like ' + pet.name;
  const heart = el('span', '', '♥');
  const count = el('span', 'like-count', String(pet.likes));
  btn.append(heart, count);

  if (getLikedPets().includes(pet.id)) btn.classList.add('liked');

  btn.addEventListener('click', async () => {
    const liked = getLikedPets();
    if (liked.includes(pet.id)) return; // one like per visitor
    try {
      const result = await api('/pets/' + pet.id + '/like', 'PATCH');
      count.textContent = result.likes;
      btn.classList.add('liked', 'pop');
      liked.push(pet.id);
      localStorage.setItem('likedPets', JSON.stringify(liked));
    } catch (err) {
      btn.title = err.message;
    }
  });
  btn.addEventListener('animationend', () => btn.classList.remove('pop'));
  return btn;
}
