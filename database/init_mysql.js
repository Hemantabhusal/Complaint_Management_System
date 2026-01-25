require('dotenv').config();
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true // To run multiple creation queries at once
});

db.connect((err) => {
    if (err) throw err;
    console.log('Connected to MySQL...');

    // Create Database
    db.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`, (err) => {
        if (err) throw err;
        console.log(`Database '${process.env.DB_NAME}' created or exists.`);
        
        // Use the Database
        db.changeUser({ database: process.env.DB_NAME }, (err) => {
            if (err) throw err;

            const createTables = `
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(255) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    role ENUM('Superadmin', 'Manager', 'Service Personnel') NOT NULL,
                    full_name VARCHAR(255)
                );

                CREATE TABLE IF NOT EXISTS items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    managed_by INT,
                    FOREIGN KEY (managed_by) REFERENCES users(id) ON DELETE SET NULL
                );

                CREATE TABLE IF NOT EXISTS complaints (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    description TEXT NOT NULL,
                    status VARCHAR(50) DEFAULT 'Open',
                    item_id INT,
                    created_by INT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL,
                    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
                );

                CREATE TABLE IF NOT EXISTS tasks (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    status VARCHAR(50) DEFAULT 'Pending',
                    notes TEXT,
                    complaint_id INT,
                    assigned_to INT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
                    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
                );
            `;

            db.query(createTables, async (err) => {
                if (err) throw err;
                console.log('Tables created.');

                // Seed Superadmin
                const superadminUser = 'admin';
                const superadminPass = 'admin123';
                const hash = await bcrypt.hash(superadminPass, 10);

                db.query('SELECT * FROM users WHERE username = ?', [superadminUser], (err, results) => {
                    if (err) throw err;
                    if (results.length === 0) {
                        db.query(
                            'INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)', 
                            [superadminUser, hash, 'Superadmin', 'System Administrator'],
                            (err) => {
                                if (err) console.error(err);
                                else console.log('Superadmin created: admin / admin123');
                                db.end();
                            }
                        );
                    } else {
                        console.log('Superadmin already exists.');
                        db.end();
                    }
                });
            });
        });
    });
});
