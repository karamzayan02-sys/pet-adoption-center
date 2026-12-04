<div align="center">

# 🐾 Paws & Homes – Pet Adoption Center

**A full-stack web application that helps pets find a forever home**

MMD302 Web Design · Course Project · **Team 11** · Project 11: Pet Adoption Center

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)

</div>

---

## 📌 Table of contents

1. [About the project](#-about-the-project)
2. [Team 11](#-team-11)
3. [Features](#-features)
4. [Technologies](#-technologies)
5. [Getting started](#-getting-started)
6. [Folder structure](#-folder-structure)
7. [Database](#-database)
8. [API reference](#-api-reference)
9. [Demo scenario](#-demo-scenario)

---

## 💡 About the project

Shelters often keep their pet lists on paper and answer the same questions by phone. Families cannot see which pets are still available, and they rarely know what happened to their adoption request.

**Paws & Homes** solves this with one website:

- **Visitors** browse pets, filter and search them, send an adoption request in two minutes and follow its status online.
- **The center staff** manage pets, adoption requests, adopters and contact messages from a separate admin side with live statistics.

The front end (HTML, CSS, JavaScript) and the back end (Node.js, Express, MySQL) work together as one website that opens from a single address: **http://localhost:3000**. Every page reads real data from the database through the API, and every form saves its data to the database.

---

## 👥 Team 11

| # | Name |
|:-:|------|
| 1 | **Mazen Mohamed Ahmed Zayan** |
| 2 | **Karam Mohamed Ahmed Zayan** |
| 3 | **Kareem Ahmed Fathi Amer** |
| 4 | **Mohamed Ashraf Zakrea Mohamed** |
| 5 | **Mohamed Mostafa Mohamed Abdelhameid** |
| 6 | **Kareem Wael Aboelala** |

---

## ✨ Features

### User side (`frontend/`)

| Page | Description |
|------|-------------|
| **Home** | Welcome section, the latest 3 pets from `GET /pets`, "how it works" section, navigation bar and footer |
| **Pets** | All available pets as cards, filter by type, age and gender, and search while typing |
| **Pet details** | Reads the id from the link (`pet.html?id=3`), loads `GET /pets/:id`, and the **Adopt me** button opens the form with the pet already selected |
| **Adopt me** | Name, phone, address, pet, home type and reason → `POST /requests`, then shows the request number |
| **My requests** | The user enters their phone number and sees their requests with the status of each one; pending requests can be cancelled |
| **About & Contact** | Information about the center and a contact form → `POST /messages` |

⭐ **Extra user feature:** a ♥ **like button with a counter** on every pet card, saved in the database.

### Admin side (`frontend/admin/`)

| Page | Description |
|------|-------------|
| **Dashboard** | Statistics from `GET /stats` – pets available, adopted, pending requests, adopters – and the latest 5 requests |
| **Manage pets** | Table of all pets with add, edit (form filled from `GET /pets/:id`) and delete with a confirmation |
| **Manage requests** | Filter by status (pending, approved, rejected, cancelled), approve, reject, change status and delete |
| **Manage adopters** | Table of adopters with add, edit and delete |
| **Messages** | Contact messages – mark as read / unread and delete |

⭐ **Extra admin feature:** **approving a request marks the pet as adopted** and hides it from the user side. Other pending requests for the same pet are rejected automatically.

### Everywhere

- ✅ Validation on every form before sending (required fields, phone `01xxxxxxxxx`, email format, minimum length, numbers in range) with clear messages under each field – no alerts.
- 🔄 Add, edit, delete and status changes update the page with the DOM, without reloading.
- 💬 A clear success or error message after every action, and a confirmation box before every delete.
- 📱 Responsive layout built with Flexbox and Grid, hover effects, transitions and animations.

---

## 🛠 Technologies

| Layer | Technologies |
|-------|--------------|
| **Front end** | HTML5, CSS3 (Flexbox, Grid, transitions, animations), JavaScript, DOM, `fetch` |
| **Back end** | Node.js, NPM, Express, nodemon |
| **Database** | MySQL (XAMPP) with the `mysql2` package |
| **Tools** | Postman, Git & GitHub, VS Code |

---

## 🚀 Getting started

### Requirements

- [Node.js](https://nodejs.org) (version 18 or newer)
- [XAMPP](https://www.apachefriends.org) (for MySQL)

### Steps

1. **Start MySQL** from the XAMPP Control Panel.
2. **Create the database:** open <http://localhost/phpmyadmin> → **Import** → choose `database/schema.sql` → **Go**.
   This creates the database `pet_adoption` with its 4 tables and sample data.
3. **Install the packages:**
   ```bash
   cd backend
   npm install
   ```
4. **Run the server:**
   ```bash
   npm start          # normal run
   npm run dev        # development run with nodemon (restarts on every change)
   ```
5. **Open the website:**

   | Side | Address |
   |------|---------|
   | User side | <http://localhost:3000> |
   | Admin side | <http://localhost:3000/admin/> |

6. **Test the API:** in Postman choose **Import** → `postman/collection.json`.

> ⚙️ The database settings are in `backend/db.js`. The XAMPP default is user `root` with an empty password. If your MySQL uses a password, change it there.

---

## 📁 Folder structure

```
team_11_pet-adoption-center/
├── frontend/
│   ├── index.html            Home
│   ├── pets.html             All pets + filters + search
│   ├── pet.html              Pet details (pet.html?id=3)
│   ├── adopt.html            "Adopt me" form
│   ├── my-requests.html      Follow and cancel requests
│   ├── contact.html          About & contact form
│   ├── admin/                Dashboard + management pages
│   ├── css/                  style.css, admin.css
│   ├── js/                   common.js + one script per page (admin/ for the admin pages)
│   └── images/               Favicon, hero picture and pet pictures
├── backend/
│   ├── package.json
│   ├── index.js              Server, routes and middleware
│   └── db.js                 MySQL connection
├── database/
│   └── schema.sql            CREATE TABLE + sample INSERT statements
├── postman/
│   └── collection.json       Every endpoint, ready to import
└── README.md
```

---

## 🗄 Database

| Table | Columns |
|-------|---------|
| **pets** | `id` (PK), `name`, `type`, `age`, `gender`, `adopted`, `image_url`, `description`, `likes` |
| **adopters** | `id` (PK), `name`, `phone`, `address` |
| **requests** | `id` (PK), `pet_id` (FK → pets), `adopter_id` (FK → adopters), `home_type`, `reason`, `status`, `date` |
| **messages** | `id` (PK), `name`, `email`, `message`, `is_read`, `created_at` |

**Relationships**

- One pet has many requests.
- One adopter has many requests.

Both foreign keys use `ON DELETE CASCADE`, so deleting a pet or an adopter also deletes their requests. Every table has at least 5 sample rows.

> `description` and `likes` were added to the `pets` table for the details page and the like counter.

---

## 🔌 API reference

Base address: `http://localhost:3000`

### Pets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/pets` | All pets (`?available=1` for available pets only) |
| GET | `/pets/:id` | One pet |
| POST | `/pets` | Add a pet |
| PUT | `/pets/:id` | Edit a pet |
| DELETE | `/pets/:id` | Delete a pet |
| PATCH | `/pets/:id/like` | Add one like |

### Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/requests` | All requests (`?search=` phone or name, `?status=`, `?limit=`) |
| GET | `/requests/:id` | One request |
| POST | `/requests` | Send an adoption request |
| PATCH | `/requests/:id/status` | **Extra:** approve, reject or cancel a request |
| DELETE | `/requests/:id` | Delete a request |

### Adopters
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/adopters` | All adopters |
| GET | `/adopters/:id` | One adopter |
| POST | `/adopters` | Add an adopter |
| PUT | `/adopters/:id` | Edit an adopter |
| DELETE | `/adopters/:id` | Delete an adopter |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/messages` | All messages |
| POST | `/messages` | Send a message (contact form) |
| PATCH | `/messages/:id` | Mark as read |
| DELETE | `/messages/:id` | Delete a message |

### Statistics and errors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Dashboard numbers, calculated with SQL `COUNT` and `SUM` |
| ANY | *unknown route* | `404 { "error": "Route not found" }` |

**Status codes:** `200` OK · `201` Created · `400` Wrong input · `404` Not found

**Middleware:** `express.json()`, a logger that prints the method and URL of every request, and `express.static` to serve the front-end pages.

---

## 🎬 Demo scenario

1. The admin adds a new pet from **Manage pets**, and it appears on the user **Pets** page.
2. A user opens its details page and presses **Adopt me**. Wrong input shows validation messages, and correct input saves the request.
3. The request appears in the admin **Manage requests** table, and the dashboard numbers increase.
4. The admin approves it. The user sees **approved** on **My requests**, and the pet is hidden from the user side.
5. The user sends a contact message, and the admin reads and deletes it.
6. The admin deletes the pet, and it disappears from the user side.

---

<div align="center">

Made with ❤️ by **Team 11** – MMD302 Web Design

</div>
