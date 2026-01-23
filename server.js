const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;
const db = new sqlite3.Database('./database/cms.db');

// Middleware
app.use(cors({
    origin: 'http://localhost:5173', // Vite default port
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'secret-key-replace-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 3600000, // 1 hour
        httpOnly: true,
        secure: false // Set to true if using HTTPS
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
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'User not found' });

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

// Users (Superadmin only, but Managers need to see Service Personnel to assign tasks)
app.get('/api/users', isAuthenticated, hasRole(['Superadmin', 'Manager']), (req, res) => {
    db.all("SELECT id, username, role, full_name FROM users", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Optional: Filter if Manager so they only see Service Personnel? For MVP, seeing all is fine.
        res.json(rows);
    });
});

app.post('/api/users', isAuthenticated, hasRole(['Superadmin']), (req, res) => {
    const { username, password, role, full_name } = req.body;
    const hash = bcrypt.hashSync(password, 10);
    db.run("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)", 
        [username, hash, role, full_name], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'User created' });
        }
    );
});

// Items (Manager, Superadmin) - Managers manage items
app.get('/api/items', isAuthenticated, (req, res) => {
    // Managers see items they manage? Or all items? Document says "Manager will have a view of all items".
    // Let's return all for simplicity or filter if needed.
    db.all("SELECT items.*, users.username as manager_name FROM items LEFT JOIN users ON items.managed_by = users.id", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/items', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { name, description } = req.body;
    db.run("INSERT INTO items (name, description, managed_by) VALUES (?, ?, ?)", 
        [name, description, req.session.user.id], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Item created' });
        }
    );
});

// Complaints (Create: Any User, Read: All (filtered by role potentially), Update: Manager)
app.get('/api/complaints', isAuthenticated, (req, res) => {
    // Everyone can see complaints? Or just theirs? 
    // Manager sees all. Service personnel might need to see relevant ones.
    // Let's allow all to see for now, optimizing for "Manager view".
    let query = "SELECT complaints.*, items.name as item_name, users.username as creator_name FROM complaints JOIN items ON complaints.item_id = items.id JOIN users ON complaints.created_by = users.id";
    // If we wanted to restrict: if (req.session.user.role === 'Service Personnel') ...
    
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/complaints', isAuthenticated, (req, res) => {
    const { description, item_id } = req.body;
    db.run("INSERT INTO complaints (description, item_id, created_by) VALUES (?, ?, ?)", 
        [description, item_id, req.session.user.id], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Complaint filed' });
        }
    );
});

app.put('/api/complaints/:id/status', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { status } = req.body; // 'Resolved'
    db.run("UPDATE complaints SET status = ? WHERE id = ?", [status, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Complaint status updated' });
    });
});

// Tasks (Create: Manager, Read: Manager/Assigned, Update: Assigned)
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

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/tasks', isAuthenticated, hasRole(['Manager', 'Superadmin']), (req, res) => {
    const { notes, complaint_id, assigned_to } = req.body;
    db.run("INSERT INTO tasks (notes, complaint_id, assigned_to) VALUES (?, ?, ?)", 
        [notes, complaint_id, assigned_to], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Task assigned' });
        }
    );
});

app.put('/api/tasks/:id/status', isAuthenticated, (req, res) => {
    const { status } = req.body;
    // Service Personnel can update their own tasks, Manager can update any
    let query = "UPDATE tasks SET status = ? WHERE id = ?";
    let params = [status, req.params.id];

    if (req.session.user.role === 'Service Personnel') {
        query += " AND assigned_to = ?";
        params.push(req.session.user.id);
    }

    db.run(query, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(403).json({ error: 'Not authorized or task not found' });
        res.json({ message: 'Task updated' });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
