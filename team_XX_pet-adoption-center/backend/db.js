// MySQL connection (XAMPP default: user "root" with an empty password)
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pet_adoption',
  dateStrings: true,          // return DATE / DATETIME as plain strings
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
