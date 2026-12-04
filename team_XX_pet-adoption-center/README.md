# Paws & Homes – Pet Adoption Center

**MMD302 Web Design – Course Project (Project 11: Pet Adoption Center)**

A pet adoption website where visitors browse pets and send adoption requests, and the center manages pets and requests.
The front end (HTML, CSS, JavaScript) and the back end (Node.js, Express, MySQL) work together as one website that opens from one address: **http://localhost:3000**.

---

## Team members and roles

| # | Name | Student ID | What they built |
|---|------|------------|-----------------|
| 1 | ____________ | ________ | Database: `schema.sql` (tables, foreign keys, sample data) and `db.js` |
| 2 | ____________ | ________ | Express server: pets + adopters endpoints, logger middleware, 404 route |
| 3 | ____________ | ________ | Express server: requests, messages and stats endpoints + Postman collection |
| 4 | ____________ | ________ | User pages: Home, Pets (filters + search), Pet details, Like button |
| 5 | ____________ | ________ | User pages: Adopt me form (validation), My requests, About & Contact |
| 6 | ____________ | ________ | Admin side: Dashboard, Manage pets, requests, adopters, Messages + CSS theme |

> Write your names and change the roles to match what each member really built.

---

## Technologies

Git & GitHub · HTML · CSS (Flexbox + Grid) · JavaScript & DOM · fetch · Node.js · NPM · Express · MySQL (XAMPP) · Postman

---

## How to run the project

1. **Install** [Node.js](https://nodejs.org) and [XAMPP](https://www.apachefriends.org).
2. **Start MySQL** from the XAMPP Control Panel.
3. **Create the database:** open <http://localhost/phpmyadmin> → *Import* → choose `database/schema.sql` → *Go*.
   (It creates the database `pet_adoption` with 4 tables and sample data.)
4. **Install the packages:**
   ```bash
   cd backend
   npm install
   ```
5. **Start the server:**
   ```bash
   npm start        # or: npm run dev   (nodemon, restarts on every change)
   ```
6. **Open the website:**
   - User side: <http://localhost:3000>
   - Admin side: <http://localhost:3000/admin/>
7. **Test the API in Postman:** *Import* → `postman/collection.json`.

> The database settings are in `backend/db.js` (XAMPP default: user `root`, empty password).
> If your MySQL has a password, change it there.

---

## Folder structure

```
team_XX_pet-adoption-center/
├── frontend/
│   ├── index.html          Home
│   ├── pets.html           All pets + filters + search
│   ├── pet.html            Pet details (pet.html?id=3)
│   ├── adopt.html          "Adopt me" form
│   ├── my-requests.html    My requests (follow + cancel)
│   ├── contact.html        About & contact form
│   ├── admin/              index.html (dashboard), pets.html, requests.html, adopters.html, messages.html
│   ├── css/                style.css, admin.css
│   ├── js/                 common.js + one file per page, admin/ for the admin pages
│   └── images/             favicon, hero picture and pet pictures
├── backend/
│   ├── package.json
│   ├── index.js            server, routes, middleware
│   └── db.js               MySQL connection
├── database/
│   └── schema.sql          CREATE TABLE + sample INSERT statements
├── postman/
│   └── collection.json     every endpoint
└── README.md
```

---

## Pages

### User side (`frontend/`)
| Page | What it does |
|------|--------------|
| Home | Welcome section, the latest 3 pets from `GET /pets`, "how it works", navigation bar and footer |
| Pets | All pets as cards from `GET /pets`, filter by type, age and gender, search while typing |
| Pet details | Reads `?id=` from the link and loads `GET /pets/:id`; "Adopt me" opens the form with the pet selected |
| Adopt me | Name, phone, address, pet, home type, reason → `POST /requests`, shows the request number |
| My requests | Search by phone → `GET /requests?search=`, cancel with `PATCH /requests/:id/status` |
| About & Contact | Information about the center + contact form → `POST /messages` |

**Extra user feature:** a ♥ like button with a counter on each pet card (`PATCH /pets/:id/like`).

### Admin side (`frontend/admin/`) – its own navigation bar, no link from the user side
| Page | What it does |
|------|--------------|
| Dashboard | Stats from `GET /stats` (pets available, adopted, pending requests, adopters) + latest 5 requests |
| Manage pets | Table from `GET /pets`, add (`POST`), edit (`GET /pets/:id` → `PUT`), delete with a confirmation |
| Manage requests | Filter by status (pending, approved, rejected, cancelled), change status (`PATCH`), delete |
| Manage adopters | Table from `GET /adopters` with add, edit and delete |
| Messages | `GET /messages`, mark as read (`PATCH /messages/:id`), delete |

**Extra admin feature:** approving a request marks the pet as adopted and hides it from the user side
(other pending requests for the same pet are rejected automatically).

---

## Database (MySQL)

| Table | Columns |
|-------|---------|
| pets | id, name, type, age, gender, adopted, image_url, description, likes |
| adopters | id, name, phone, address |
| requests | id, pet_id → pets.id, adopter_id → adopters.id, home_type, reason, status, date |
| messages | id, name, email, message, is_read, created_at |

Relationships: one pet has many requests; one adopter has many requests (foreign keys with `ON DELETE CASCADE`).
`description` and `likes` were added to `pets` for the details page and the like counter.

---

## API endpoints

| Resource | Endpoints |
|----------|-----------|
| Pets | `GET /pets`, `GET /pets/:id`, `POST /pets`, `PUT /pets/:id`, `DELETE /pets/:id`, `PATCH /pets/:id/like` |
| Requests | `GET /requests` (`?search=`, `?status=`, `?limit=`), `GET /requests/:id`, `POST /requests`, `PATCH /requests/:id/status`, `DELETE /requests/:id` |
| Adopters | `GET /adopters`, `GET /adopters/:id`, `POST /adopters`, `PUT /adopters/:id`, `DELETE /adopters/:id` |
| Messages | `GET /messages`, `POST /messages`, `PATCH /messages/:id`, `DELETE /messages/:id` |
| Statistics | `GET /stats` (SQL `COUNT` and `SUM`) |
| Extra | `PATCH /requests/:id/status` – approve or reject a request (admin requests table) |
| Other | Any unknown route → `404 { "error": "Route not found" }` |

Status codes: `200` OK, `201` created, `400` wrong input, `404` not found.
Middleware: `express.json()`, a logger that prints the method and URL of every request, and `express.static('frontend')`.

---

## Scenario for the discussion

1. The admin adds a new pet from **Manage pets** → it appears on the user **Pets** page.
2. A user opens its details page and presses **Adopt me**; wrong input shows validation messages, correct input saves the request.
3. The request appears in the admin **Manage requests** table and the dashboard numbers increase.
4. The admin approves it → the user sees **approved** on **My requests** and the pet is hidden from the user side.
5. The user sends a contact message → the admin marks it as read and deletes it.
6. The admin deletes the pet → it disappears from the user side.
