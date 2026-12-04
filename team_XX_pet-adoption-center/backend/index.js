// =========================================================
//  Pet Adoption Center - Express server
//  Serves the front-end pages and the REST API from one address:
//  http://localhost:3000
// =========================================================
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.use(express.json());

// Logger middleware: prints the method and URL of every request
app.use((req, res, next) => {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next();
});

// Serve the front-end pages (user side + admin side)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Helpers ----------
const PET_TYPES = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'];
const GENDERS = ['Male', 'Female'];
const HOME_TYPES = ['Apartment', 'House with garden', 'Villa', 'Farm'];
const REQUEST_STATUSES = ['pending', 'approved', 'rejected', 'cancelled'];
const PHONE_REGEX = /^01\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

// Wraps async route handlers so database errors return status 500 with a message
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
};

function validatePet(body) {
  const { name, type, age, gender, image_url } = body;
  if (isEmpty(name) || isEmpty(type) || isEmpty(age) || isEmpty(gender) || isEmpty(image_url)) {
    return 'Name, type, age, gender and image URL are required';
  }
  if (!PET_TYPES.includes(type)) return 'Type must be one of: ' + PET_TYPES.join(', ');
  if (!GENDERS.includes(gender)) return 'Gender must be Male or Female';
  const n = Number(age);
  if (!Number.isInteger(n) || n < 0 || n > 30) return 'Age must be a whole number between 0 and 30';
  return null;
}

function validateAdopter(body) {
  const { name, phone, address } = body;
  if (isEmpty(name) || isEmpty(phone) || isEmpty(address)) return 'Name, phone and address are required';
  if (!PHONE_REGEX.test(String(phone).trim())) return 'Phone must be 11 digits starting with 01';
  return null;
}

// SELECT used by every requests endpoint (joins the pet and the adopter)
const REQUEST_SELECT = `
  SELECT r.id, r.pet_id, r.adopter_id, r.home_type, r.reason, r.status, r.date,
         p.name AS pet_name, p.type AS pet_type, p.image_url AS pet_image,
         a.name AS adopter_name, a.phone AS adopter_phone, a.address AS adopter_address
  FROM requests r
  JOIN pets p     ON p.id = r.pet_id
  JOIN adopters a ON a.id = r.adopter_id`;

// =========================================================
//  PETS
// =========================================================

// GET /pets  (optional filters: ?available=1  ?type=  ?gender=  ?search=)
app.get('/pets', handle(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.available === '1') where.push('adopted = 0');
  if (req.query.type) { where.push('type = ?'); params.push(req.query.type); }
  if (req.query.gender) { where.push('gender = ?'); params.push(req.query.gender); }
  if (req.query.search) { where.push('name LIKE ?'); params.push('%' + req.query.search + '%'); }
  let sql = 'SELECT * FROM pets';
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY id DESC';
  const [rows] = await db.query(sql, params);
  res.status(200).json(rows);
}));

// GET /pets/:id
app.get('/pets/:id', handle(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM pets WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Pet not found' });
  res.status(200).json(rows[0]);
}));

// POST /pets
app.post('/pets', handle(async (req, res) => {
  const error = validatePet(req.body);
  if (error) return res.status(400).json({ error });
  const { name, type, age, gender, image_url, description } = req.body;
  const adopted = req.body.adopted ? 1 : 0;
  const [result] = await db.query(
    'INSERT INTO pets (name, type, age, gender, adopted, image_url, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name.trim(), type, Number(age), gender, adopted, image_url.trim(), description || '']
  );
  const [rows] = await db.query('SELECT * FROM pets WHERE id = ?', [result.insertId]);
  res.status(201).json({ message: 'Pet added successfully', pet: rows[0] });
}));

// PUT /pets/:id
app.put('/pets/:id', handle(async (req, res) => {
  const error = validatePet(req.body);
  if (error) return res.status(400).json({ error });
  const { name, type, age, gender, image_url, description } = req.body;
  const adopted = req.body.adopted ? 1 : 0;
  const [result] = await db.query(
    'UPDATE pets SET name = ?, type = ?, age = ?, gender = ?, adopted = ?, image_url = ?, description = ? WHERE id = ?',
    [name.trim(), type, Number(age), gender, adopted, image_url.trim(), description || '', req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Pet not found' });
  const [rows] = await db.query('SELECT * FROM pets WHERE id = ?', [req.params.id]);
  res.status(200).json({ message: 'Pet updated successfully', pet: rows[0] });
}));

// DELETE /pets/:id  (its requests are deleted too: ON DELETE CASCADE)
app.delete('/pets/:id', handle(async (req, res) => {
  const [result] = await db.query('DELETE FROM pets WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Pet not found' });
  res.status(200).json({ message: 'Pet deleted successfully' });
}));

// PATCH /pets/:id/like  (extra user feature: like button with a counter)
app.patch('/pets/:id/like', handle(async (req, res) => {
  const [result] = await db.query('UPDATE pets SET likes = likes + 1 WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Pet not found' });
  const [rows] = await db.query('SELECT id, likes FROM pets WHERE id = ?', [req.params.id]);
  res.status(200).json(rows[0]);
}));

// =========================================================
//  REQUESTS (adoption requests)
// =========================================================

// GET /requests  (?search= adopter phone or name, ?status=)
app.get('/requests', handle(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.search) {
    where.push('(a.phone LIKE ? OR a.name LIKE ?)');
    params.push('%' + req.query.search.trim() + '%', '%' + req.query.search.trim() + '%');
  }
  if (req.query.status) { where.push('r.status = ?'); params.push(req.query.status); }
  let sql = REQUEST_SELECT;
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY r.id DESC';
  if (req.query.limit) { sql += ' LIMIT ?'; params.push(Number(req.query.limit)); }
  const [rows] = await db.query(sql, params);
  res.status(200).json(rows);
}));

// GET /requests/:id
app.get('/requests/:id', handle(async (req, res) => {
  const [rows] = await db.query(REQUEST_SELECT + ' WHERE r.id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Request not found' });
  res.status(200).json(rows[0]);
}));

// POST /requests  (the "Adopt me" form)
// body: { name, phone, address, pet_id, home_type, reason }
app.post('/requests', handle(async (req, res) => {
  const { name, phone, address, pet_id, home_type, reason } = req.body;
  if ([name, phone, address, pet_id, home_type, reason].some(isEmpty)) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!PHONE_REGEX.test(String(phone).trim())) {
    return res.status(400).json({ error: 'Phone must be 11 digits starting with 01' });
  }
  if (String(reason).trim().length < 20) {
    return res.status(400).json({ error: 'Reason must be at least 20 characters' });
  }
  if (!HOME_TYPES.includes(home_type)) {
    return res.status(400).json({ error: 'Home type must be one of: ' + HOME_TYPES.join(', ') });
  }

  const [pets] = await db.query('SELECT * FROM pets WHERE id = ?', [pet_id]);
  if (pets.length === 0) return res.status(404).json({ error: 'Pet not found' });
  if (pets[0].adopted) return res.status(400).json({ error: 'Sorry, this pet is already adopted' });

  // Find the adopter by phone, or create a new one
  let adopterId;
  const [found] = await db.query('SELECT id FROM adopters WHERE phone = ?', [phone.trim()]);
  if (found.length > 0) {
    adopterId = found[0].id;
    await db.query('UPDATE adopters SET name = ?, address = ? WHERE id = ?', [name.trim(), address.trim(), adopterId]);
  } else {
    const [added] = await db.query('INSERT INTO adopters (name, phone, address) VALUES (?, ?, ?)',
      [name.trim(), phone.trim(), address.trim()]);
    adopterId = added.insertId;
  }

  const [result] = await db.query(
    'INSERT INTO requests (pet_id, adopter_id, home_type, reason, status, date) VALUES (?, ?, ?, ?, ?, CURDATE())',
    [pet_id, adopterId, home_type, reason.trim(), 'pending']
  );
  res.status(201).json({ message: 'Request sent successfully', id: result.insertId });
}));

// PATCH /requests/:id/status  (approve / reject by admin, cancel by user)
// Extra admin feature: approving a request marks the pet as adopted (hidden from the user side)
app.patch('/requests/:id/status', handle(async (req, res) => {
  const { status } = req.body;
  if (!REQUEST_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Status must be one of: ' + REQUEST_STATUSES.join(', ') });
  }
  const [rows] = await db.query('SELECT * FROM requests WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Request not found' });
  const request = rows[0];

  // A user can only cancel a request that is still pending
  if (status === 'cancelled' && request.status !== 'pending') {
    return res.status(400).json({ error: 'Only pending requests can be cancelled' });
  }

  await db.query('UPDATE requests SET status = ? WHERE id = ?', [status, request.id]);

  if (status === 'approved') {
    await db.query('UPDATE pets SET adopted = 1 WHERE id = ?', [request.pet_id]);
    // the other pending requests for the same pet are rejected
    await db.query("UPDATE requests SET status = 'rejected' WHERE pet_id = ? AND id <> ? AND status = 'pending'",
      [request.pet_id, request.id]);
  } else if (request.status === 'approved') {
    // the request is no longer approved, so the pet is available again
    await db.query('UPDATE pets SET adopted = 0 WHERE id = ?', [request.pet_id]);
  }

  const [updated] = await db.query(REQUEST_SELECT + ' WHERE r.id = ?', [request.id]);
  res.status(200).json({ message: 'Status changed to ' + status, request: updated[0] });
}));

// DELETE /requests/:id
app.delete('/requests/:id', handle(async (req, res) => {
  const [result] = await db.query('DELETE FROM requests WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Request not found' });
  res.status(200).json({ message: 'Request deleted successfully' });
}));

// =========================================================
//  ADOPTERS
// =========================================================

app.get('/adopters', handle(async (req, res) => {
  const [rows] = await db.query(`
    SELECT a.*, COUNT(r.id) AS requests_count
    FROM adopters a LEFT JOIN requests r ON r.adopter_id = a.id
    GROUP BY a.id ORDER BY a.id DESC`);
  res.status(200).json(rows);
}));

app.get('/adopters/:id', handle(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM adopters WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Adopter not found' });
  res.status(200).json(rows[0]);
}));

app.post('/adopters', handle(async (req, res) => {
  const error = validateAdopter(req.body);
  if (error) return res.status(400).json({ error });
  const { name, phone, address } = req.body;
  const [exists] = await db.query('SELECT id FROM adopters WHERE phone = ?', [phone.trim()]);
  if (exists.length > 0) return res.status(400).json({ error: 'An adopter with this phone already exists' });
  const [result] = await db.query('INSERT INTO adopters (name, phone, address) VALUES (?, ?, ?)',
    [name.trim(), phone.trim(), address.trim()]);
  res.status(201).json({ message: 'Adopter added successfully', id: result.insertId });
}));

app.put('/adopters/:id', handle(async (req, res) => {
  const error = validateAdopter(req.body);
  if (error) return res.status(400).json({ error });
  const { name, phone, address } = req.body;
  const [exists] = await db.query('SELECT id FROM adopters WHERE phone = ? AND id <> ?', [phone.trim(), req.params.id]);
  if (exists.length > 0) return res.status(400).json({ error: 'Another adopter already uses this phone' });
  const [result] = await db.query('UPDATE adopters SET name = ?, phone = ?, address = ? WHERE id = ?',
    [name.trim(), phone.trim(), address.trim(), req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Adopter not found' });
  res.status(200).json({ message: 'Adopter updated successfully' });
}));

app.delete('/adopters/:id', handle(async (req, res) => {
  const [result] = await db.query('DELETE FROM adopters WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Adopter not found' });
  res.status(200).json({ message: 'Adopter deleted successfully' });
}));

// =========================================================
//  MESSAGES (contact form)
// =========================================================

app.get('/messages', handle(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM messages ORDER BY created_at DESC, id DESC');
  res.status(200).json(rows);
}));

app.post('/messages', handle(async (req, res) => {
  const { name, email, message } = req.body;
  if ([name, email, message].some(isEmpty)) return res.status(400).json({ error: 'Name, email and message are required' });
  if (!EMAIL_REGEX.test(String(email).trim())) return res.status(400).json({ error: 'Email format is not correct' });
  if (String(message).trim().length < 10) return res.status(400).json({ error: 'Message must be at least 10 characters' });
  const [result] = await db.query('INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
    [name.trim(), email.trim(), message.trim()]);
  res.status(201).json({ message: 'Message sent successfully', id: result.insertId });
}));

// PATCH /messages/:id  -> mark as read (or unread with { "is_read": false })
app.patch('/messages/:id', handle(async (req, res) => {
  const isRead = req.body.is_read === undefined ? 1 : (req.body.is_read ? 1 : 0);
  const [result] = await db.query('UPDATE messages SET is_read = ? WHERE id = ?', [isRead, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
  res.status(200).json({ message: isRead ? 'Message marked as read' : 'Message marked as unread' });
}));

app.delete('/messages/:id', handle(async (req, res) => {
  const [result] = await db.query('DELETE FROM messages WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
  res.status(200).json({ message: 'Message deleted successfully' });
}));

// =========================================================
//  STATISTICS (admin dashboard) - calculated with SQL COUNT and SUM
// =========================================================

app.get('/stats', handle(async (req, res) => {
  const [[pets]] = await db.query(
    'SELECT COUNT(*) AS total, SUM(adopted = 0) AS available, SUM(adopted = 1) AS adopted FROM pets');
  const [[requests]] = await db.query(
    "SELECT COUNT(*) AS total, SUM(status = 'pending') AS pending FROM requests");
  const [[adopters]] = await db.query('SELECT COUNT(*) AS total FROM adopters');
  const [[messages]] = await db.query('SELECT SUM(is_read = 0) AS unread FROM messages');
  res.status(200).json({
    pets_available: Number(pets.available) || 0,
    pets_adopted: Number(pets.adopted) || 0,
    pending_requests: Number(requests.pending) || 0,
    adopters: Number(adopters.total) || 0,
    total_pets: Number(pets.total) || 0,
    total_requests: Number(requests.total) || 0,
    unread_messages: Number(messages.unread) || 0
  });
}));

// =========================================================
//  404 - any other route
// =========================================================
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler: a request body that is not valid JSON -> 400
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Pet Adoption Center running at http://localhost:${PORT}`);
  console.log(`Admin side:                     http://localhost:${PORT}/admin/`);
});
