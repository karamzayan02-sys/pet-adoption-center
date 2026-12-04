// =========================================================
//  contact.js - contact form: validation + POST /messages
// =========================================================
const form = document.querySelector('#contact-form');
const messageBox = document.querySelector('#message');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const textInput = document.querySelector('#text');

function validateField(input) {
  const v = input.value;
  let msg = '';
  if (input === nameInput) msg = rules.required(v, 'Name') || rules.minLength(v, 'Name', 3);
  if (input === emailInput) msg = rules.required(v, 'Email') || rules.email(v);
  if (input === textInput) msg = rules.required(v, 'Message') || rules.minLength(v, 'Message', 10);
  return setError(input, msg);
}

[nameInput, emailInput, textInput].forEach((input) => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.classList.contains('invalid')) validateField(input);
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage(messageBox);
  const ok = [nameInput, emailInput, textInput].map(validateField).every(Boolean);
  if (!ok) {
    showMessage(messageBox, 'Please fix the errors shown in red.', 'error');
    return;
  }
  try {
    await api('/messages', 'POST', {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      message: textInput.value.trim()
    });
    showMessage(messageBox, 'Thank you, ' + nameInput.value.trim() + '! Your message was sent. We will reply soon.', 'success');
    form.reset();
    clearErrors(form);
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
});
