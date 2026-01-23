// const sqlite3 = require('sqlite3').verbose();
// const bcrypt = require('bcryptjs');
// const db = new sqlite3.Database('./database/cms.db');


const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const dbPath = path.join(__dirname, 'cms.db');

console.log('Database initialization started...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open DB:', err.message);
    return;
  }
  console.log('Database opened successfully');
});


db.serialize(() => {
    // 1. Users Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('Superadmin', 'Manager', 'Service Personnel')),
        full_name TEXT
    )`);

    // 2. Items Table
    db.run(`CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        managed_by INTEGER,
        FOREIGN KEY (managed_by) REFERENCES users(id)
    )`);

    // 3. Complaints Table
    db.run(`CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        status TEXT DEFAULT 'Open',
        item_id INTEGER,
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (item_id) REFERENCES items(id),
        FOREIGN KEY (created_by) REFERENCES users(id)
    )`);

    // 4. Tasks Table
    db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        status TEXT DEFAULT 'Pending',
        notes TEXT,
        complaint_id INTEGER,
        assigned_to INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (complaint_id) REFERENCES complaints(id),
        FOREIGN KEY (assigned_to) REFERENCES users(id)
    )`);

    // Seed Superadmin
    const superadminUser = 'admin';
    const superadminPass = 'admin123';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(superadminPass, salt);

    db.get("SELECT * FROM users WHERE username = ?", [superadminUser], (err, row) => {
        if (!row) {
            const stmt = db.prepare("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)");
            stmt.run(superadminUser, hash, 'Superadmin', 'System Administrator', (err) => {
                if (err) console.error(err.message);
                else console.log("Superadmin created: admin / admin123");
                stmt.finalize();
                db.close(() => console.log("Database connection closed."));
            });
        } else {
            console.log("Superadmin already exists.");
            db.close(() => console.log("Database connection closed."));
        }
    });
});

console.log("Database initialization started...");
