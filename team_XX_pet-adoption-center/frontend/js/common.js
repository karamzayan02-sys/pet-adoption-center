// =========================================================
//  common.js - helpers used by every page (user + admin)
// =========================================================

// ---------- API helper (fetch) ----------
// Calls the API, waits for the JSON answer and throws an Error
// with the server message when the answer is not OK.
async function api(url, method = 'GET', data = null) {
  const options = { method, headers: {} };
  if (data !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  let res;
  try {
    res = await fetch(url, options);
  } catch (err) {
    throw new Error('Cannot reach the server. Make sure it is running (npm start).');
  }
  let body = null;
  try {
    body = await res.json();
  } catch (err) {
    body = null;
  }
  if (!res.ok) {
    throw new Error((body && body.error) || 'Something went wrong (status ' + res.status + ')');
  }
  return body;
}

// ---------- Success / error messages on the page ----------
function showMessage(box, text, type = 'success') {
  box.textContent = text;
  box.className = 'alert alert-' + type;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideMessage(box) {
  box.textContent = '';
  box.className = 'hidden';
}

// ---------- Small DOM helper ----------
// el('p', 'note', 'Hello') -> <p class="note">Hello</p>
function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

// Image with a default picture when the link is broken
function petImage(src, alt, className = '') {
  const img = el('img', className);
  img.src = src || '/images/pets/default.svg';
  img.alt = alt;
  img.loading = 'lazy';
  img.addEventListener('error', () => {
    if (!img.src.endsWith('/images/pets/default.svg')) img.src = '/images/pets/default.svg';
  });
  return img;
}

function badge(text, type) {
  return el('span', 'badge badge-' + type, text);
}

// ---------- Formatting ----------
function formatAge(age) {
  const n = Number(age);
  if (n === 0) return 'Under 1 year';
  if (n === 1) return '1 year';
  return n + ' years';
}

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value.replace(' ', 'T'));
  if (isNaN(d)) return value;
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (value.length > 10) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  return d.toLocaleDateString('en-GB', options);
}

// ---------- Form validation helpers ----------
const PHONE_REGEX = /^01\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shows the error under a field: needs <small class="error-text" id="<fieldId>-error">
function setError(input, message) {
  const box = document.getElementById(input.id + '-error');
  if (message) {
    input.classList.add('invalid');
    if (box) box.textContent = message;
    return false;
  }
  input.classList.remove('invalid');
  if (box) box.textContent = '';
  return true;
}

function clearErrors(form) {
  form.querySelectorAll('.invalid').forEach((i) => i.classList.remove('invalid'));
  form.querySelectorAll('.error-text').forEach((e) => { e.textContent = ''; });
}

// Rules used by several forms. Each returns an error message or ''.
const rules = {
  required: (v, label) => (v.trim() === '' ? label + ' is required' : ''),
  phone: (v) => (!PHONE_REGEX.test(v.trim()) ? 'Phone must be 11 digits starting with 01' : ''),
  email: (v) => (!EMAIL_REGEX.test(v.trim()) ? 'Enter a valid email, for example name@mail.com' : ''),
  minLength: (v, label, n) => (v.trim().length < n ? label + ' must be at least ' + n + ' characters' : ''),
  numberRange: (v, label, min, max) => {
    const n = Number(v);
    if (v.trim() === '' || !Number.isInteger(n) || n < min || n > max) {
      return label + ' must be a whole number between ' + min + ' and ' + max;
    }
    return '';
  }
};

// ---------- Confirmation box (DOM, no browser alert) ----------
function confirmBox(title, text) {
  return new Promise((resolve) => {
    const overlay = el('div', 'modal-overlay');
    const modal = el('div', 'modal');
    const buttons = el('div', 'modal-buttons');
    const cancelBtn = el('button', 'btn btn-gray', 'Cancel');
    const okBtn = el('button', 'btn btn-danger', 'Yes, delete');
    cancelBtn.type = 'button';
    okBtn.type = 'button';
    buttons.append(cancelBtn, okBtn);
    modal.append(el('h3', '', title), el('p', '', text), buttons);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    okBtn.focus();

    const close = (answer) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      resolve(answer);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    cancelBtn.addEventListener('click', () => close(false));
    okBtn.addEventListener('click', () => close(true));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(false); });
    document.addEventListener('keydown', onKey);
  });
}

// ---------- Navigation: highlight the current page + footer year ----------
document.addEventListener('DOMContentLoaded', () => {
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const target = link.getAttribute('href').split('/').pop();
    if (target === current) link.classList.add('active');
  });
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});
