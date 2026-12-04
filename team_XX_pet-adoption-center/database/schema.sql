-- =========================================================
--  Pet Adoption Center - MySQL database (XAMPP)
--  Run this file in phpMyAdmin (Import) or the MySQL console.
-- =========================================================

DROP DATABASE IF EXISTS pet_adoption;
CREATE DATABASE pet_adoption CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE pet_adoption;

-- ---------- pets ----------
CREATE TABLE pets (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  type        VARCHAR(50)  NOT NULL,            -- Dog, Cat, Rabbit, Bird, Other
  age         INT          NOT NULL,            -- age in years (0 = less than 1 year)
  gender      ENUM('Male','Female') NOT NULL,
  adopted     TINYINT(1)   NOT NULL DEFAULT 0,  -- 0 = available, 1 = adopted
  image_url   VARCHAR(255) NOT NULL,
  description TEXT,
  likes       INT          NOT NULL DEFAULT 0
);

-- ---------- adopters ----------
CREATE TABLE adopters (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL,
  phone   VARCHAR(11)  NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL
);

-- ---------- requests ----------
-- One pet has many requests; one adopter has many requests.
CREATE TABLE requests (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  pet_id     INT NOT NULL,
  adopter_id INT NOT NULL,
  home_type  VARCHAR(50) NOT NULL,              -- Apartment, House with garden, Villa, Farm
  reason     TEXT NOT NULL,
  status     ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  date       DATE NOT NULL,
  CONSTRAINT fk_requests_pet     FOREIGN KEY (pet_id)     REFERENCES pets(id)     ON DELETE CASCADE,
  CONSTRAINT fk_requests_adopter FOREIGN KEY (adopter_id) REFERENCES adopters(id) ON DELETE CASCADE
);

-- ---------- messages ----------
CREATE TABLE messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
--  Sample data (at least 5 rows in every table)
-- =========================================================

INSERT INTO pets (name, type, age, gender, adopted, image_url, description, likes) VALUES
('Max',    'Dog',    3, 'Male',   0, '/images/pets/dog1.svg',    'A friendly golden dog who loves long walks and playing fetch. Fully vaccinated.', 12),
('Luna',   'Cat',    2, 'Female', 0, '/images/pets/cat1.svg',    'A calm grey cat who enjoys sunny windows and gentle cuddles.', 9),
('Bella',  'Dog',    1, 'Female', 0, '/images/pets/dog2.svg',    'A playful young dog, very good with children and other dogs.', 15),
('Oliver', 'Cat',    5, 'Male',   1, '/images/pets/cat2.svg',    'A relaxed orange cat who already found his forever home.', 20),
('Snowy',  'Rabbit', 1, 'Female', 0, '/images/pets/rabbit1.svg', 'A soft white rabbit who loves carrots and quiet homes.', 7),
('Kiwi',   'Bird',   2, 'Male',   0, '/images/pets/bird1.svg',   'A cheerful green parrot who can whistle three songs.', 5),
('Rocky',  'Dog',    8, 'Male',   0, '/images/pets/dog3.svg',    'A gentle senior dog looking for a calm and loving family.', 11),
('Mimi',   'Cat',    0, 'Female', 0, '/images/pets/cat3.svg',    'A tiny kitten, curious and full of energy.', 18);

INSERT INTO adopters (name, phone, address) VALUES
('Ahmed Hassan',   '01012345678', '12 Tahrir St, Cairo'),
('Sara Mahmoud',   '01123456789', '5 Nile Corniche, Giza'),
('Omar Khaled',    '01234567890', '33 Abbas El Akkad, Nasr City'),
('Mona Adel',      '01598765432', '7 Gleem St, Alexandria'),
('Youssef Ali',    '01087654321', '20 Road 9, Maadi');

INSERT INTO requests (pet_id, adopter_id, home_type, reason, status, date) VALUES
(4, 1, 'Apartment',         'I live alone and work from home, so I can give the cat a lot of attention.', 'approved', '2026-11-20'),
(1, 2, 'House with garden', 'We have a big garden and two kids who really want a dog to play with.',      'pending',  '2026-11-28'),
(3, 3, 'Villa',             'Our family had a dog before and we have experience taking care of dogs.',     'pending',  '2026-12-01'),
(5, 4, 'Apartment',         'My daughter loves rabbits and we prepared a large clean cage for it.',       'rejected', '2026-11-25'),
(2, 5, 'Apartment',         'I want a calm companion cat and I have a quiet home with no other pets.',    'pending',  '2026-12-02'),
(6, 1, 'Apartment',         'I have kept birds for years and I have a big cage and the right food.',      'cancelled','2026-11-22');

INSERT INTO messages (name, email, message, is_read, created_at) VALUES
('Nour Samir',    'nour@example.com',   'What are your opening hours on Fridays?',                        0, '2026-12-01 10:15:00'),
('Karim Fathy',   'karim@example.com',  'Can I volunteer at the center on weekends?',                     1, '2026-11-29 16:40:00'),
('Hana Tarek',    'hana@example.com',   'Do the pets come vaccinated and with a health certificate?',     0, '2026-12-02 12:05:00'),
('Mostafa Ehab',  'mostafa@example.com','I would like to donate food for the cats. How can I do that?',  1, '2026-11-27 09:30:00'),
('Laila Sherif',  'laila@example.com',  'Thank you for helping us adopt Oliver, he is doing great!',      0, '2026-12-03 18:20:00');
