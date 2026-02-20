require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Database Connection Pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'], // Vite default ports
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 3600000,
        httpOnly: true,
        secure: false
    }
}));

// Helper Middleware for Auth
const isAuthenticated = (req, res, next) => {
    if (req.session.user) return next();
    res.status(401).json({ error: 'Unauthorized' });
};

const hasRole = (roles) => {
    return (req, res, next) => {
        if (req.session.user && roles.includes(req.session.user.role)) {
            return next();
        }
        res.status(403).json({ error: 'Forbidden' });
    };
};

// --- ROUTES ---

// Auth
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query("SELECT * FROM users WHERE username = ?", [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(400).json({ error: 'User not found' });

        const user = results[0];
        if (bcrypt.compareSync(password, user.password)) {
            req.session.user = { id: user.id, username: user.username, role: user.role, full_name: user.full_name };
            res.json({ message: 'Login successful', user: req.session.user });
        } else {
            res.status(400).json({ error: 'Invalid credentials' });
        }
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

app.get('/api/me', (req, res) => {
    if (req.session.user) res.json(req.session.user);
    else res.status(401).json({ error: 'Not logged in' });
});

// Users (Superadmin only, Managers can view)
app.get('/api/users', isAuthenticated, hasRole(['Superadmin', 'Manager']), (req, res) => {
    db.query("SELECT id, username, role, full_name FROM users", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/users', isAuthenticated, hasRole(['Superadmin']), (req, res) => {
    const { username, password, role, full_name } = req.body;
    const hash = bcrypt.hashSync(password, 10);
    db.query("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)", 
        [username, hash, role, full_name], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: results.insertId, message: 'User created' });
        }
    );
});

// Items (Manager, Superadmin)
app.get('/api/items', isAuthenticated, (req, res) => {
    db.query("SELECT items.*, users.username as manager_name FROM items LEFT JOIN users ON items.managed_by = users.id", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/items', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { name, description } = req.body;
    db.query("INSERT INTO items (name, description, managed_by) VALUES (?, ?, ?)", 
        [name, description, req.session.user.id], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: results.insertId, message: 'Item created' });
        }
    );
});

// Complaints
app.get('/api/complaints', isAuthenticated, (req, res) => {
    let query = "SELECT complaints.*, items.name as item_name, users.username as creator_name FROM complaints JOIN items ON complaints.item_id = items.id JOIN users ON complaints.created_by = users.id";
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/complaints', isAuthenticated, (req, res) => {
    const { description, item_id } = req.body;
    db.query("INSERT INTO complaints (description, item_id, created_by) VALUES (?, ?, ?)", 
        [description, item_id, req.session.user.id], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: results.insertId, message: 'Complaint filed' });
        }
    );
});

app.put('/api/complaints/:id/status', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { status } = req.body;
    db.query("UPDATE complaints SET status = ? WHERE id = ?", [status, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Complaint status updated' });
    });
});

// Tasks
app.get('/api/tasks', isAuthenticated, (req, res) => {
    let query = `
        SELECT tasks.*, complaints.description as complaint_desc, users.username as assignee_name 
        FROM tasks 
        JOIN complaints ON tasks.complaint_id = complaints.id 
        JOIN users ON tasks.assigned_to = users.id
    `;
    const params = [];
    
    if (req.session.user.role === 'Service Personnel') {
        query += " WHERE tasks.assigned_to = ?";
        params.push(req.session.user.id);
    }

    db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/tasks', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { notes, complaint_id, assigned_to } = req.body;
    db.query("INSERT INTO tasks (notes, complaint_id, assigned_to) VALUES (?, ?, ?)", 
        [notes, complaint_id, assigned_to], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: results.insertId, message: 'Task assigned' });
        }
    );
});

app.put('/api/tasks/:id/status', isAuthenticated, (req, res) => {
    const { status } = req.body;
    let query = "UPDATE tasks SET status = ? WHERE id = ?";
    let params = [status, req.params.id];

    if (req.session.user.role === 'Service Personnel') {
        query += " AND assigned_to = ?";
        params.push(req.session.user.id);
    }

    db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(403).json({ error: 'Not authorized or task not found' });
        res.json({ message: 'Task updated' });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});