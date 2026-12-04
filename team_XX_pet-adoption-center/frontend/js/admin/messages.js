// =========================================================
//  messages.js - messages from the contact form:
//  GET /messages, mark as read (PATCH) and delete (DELETE)
// =========================================================
const messageBox = document.querySelector('#message');
const tbody = document.querySelector('#messages-body');
const readFilter = document.querySelector('#read-filter');
const unreadCount = document.querySelector('#unread-count');

let allMessages = [];

async function loadMessages() {
  try {
    allMessages = await api('/messages');
    renderTable();
  } catch (err) {
    tbody.innerHTML = '';
    showMessage(messageBox, err.message, 'error');
  }
}

function renderTable() {
  const filter = readFilter.value;
  const list = allMessages.filter((m) =>
    filter === 'all' || (filter === 'unread' && !Number(m.is_read)) || (filter === 'read' && Number(m.is_read)));
  unreadCount.textContent = allMessages.filter((m) => !Number(m.is_read)).length;
  tbody.innerHTML = '';
  if (list.length === 0) {
    const tr = el('tr');
    const td = el('td', 'empty', 'No messages here.');
    td.colSpan = 7;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach((m) => tbody.appendChild(createRow(m)));
}

function createRow(m) {
  const tr = el('tr');
  const isRead = Number(m.is_read) === 1;
  if (!isRead) tr.classList.add('row-unread');

  const status = el('td');
  status.appendChild(isRead ? badge('Read', 'cancelled') : badge('New', 'new'));

  const actions = el('td');
  const box = el('div', 'actions');
  const readBtn = el('button', 'btn btn-small', isRead ? 'Mark unread' : 'Mark as read');
  readBtn.type = 'button';
  readBtn.addEventListener('click', () => toggleRead(m));
  const deleteBtn = el('button', 'btn btn-small btn-danger', 'Delete');
  deleteBtn.type = 'button';
  deleteBtn.addEventListener('click', () => deleteMessage(m));
  box.append(readBtn, deleteBtn);
  actions.appendChild(box);

  const email = el('td');
  const mail = el('a', '', m.email);
  mail.href = 'mailto:' + m.email;
  email.appendChild(mail);

  tr.append(el('td', '', '#' + m.id), el('td', '', m.name), email, el('td', 'reason-cell', m.message),
    el('td', 'nowrap', formatDate(m.created_at)), status, actions);
  return tr;
}

async function toggleRead(m) {
  const newValue = !Number(m.is_read);
  try {
    const result = await api('/messages/' + m.id, 'PATCH', { is_read: newValue });
    m.is_read = newValue ? 1 : 0;
    renderTable();
    showMessage(messageBox, 'Message #' + m.id + ': ' + result.message.toLowerCase() + '.', 'success');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

async function deleteMessage(m) {
  const yes = await confirmBox('Delete message #' + m.id + '?', 'The message from ' + m.name + ' will be deleted.');
  if (!yes) return;
  try {
    await api('/messages/' + m.id, 'DELETE');
    allMessages = allMessages.filter((x) => x.id !== m.id);
    renderTable();
    showMessage(messageBox, 'Message #' + m.id + ' was deleted successfully.', 'success');
  } catch (err) {
    showMessage(messageBox, err.message, 'error');
  }
}

readFilter.addEventListener('change', renderTable);
loadMessages();
