import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, Tabs, Tab, Table, TableBody, TableCell, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent, TextField, Select, MenuItem, InputLabel, FormControl, IconButton } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import api from '../api';

// Components for different views
const UsersView = () => {
    const [users, setUsers] = useState([]);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '', full_name: '', role: 'Service Personnel' });

    useEffect(() => { loadUsers(); }, []);
    const loadUsers = async () => { const res = await api.get('/users'); setUsers(res.data); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await api.post('/users', formData);
        setOpen(false);
        loadUsers();
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h5">Users</Typography>
                <Button variant="contained" onClick={() => setOpen(true)}>Create User</Button>
            </Box>
            <Paper>
                <Table>
                    <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Username</TableCell><TableCell>Full Name</TableCell><TableCell>Role</TableCell></TableRow></TableHead>
                    <TableBody>
                        {users.map(u => (
                            <TableRow key={u.id}><TableCell>{u.id}</TableCell><TableCell>{u.username}</TableCell><TableCell>{u.full_name}</TableCell><TableCell>{u.role}</TableCell></TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Paper>
            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Create User</DialogTitle>
                <DialogContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Username" fullWidth required onChange={e => setFormData({...formData, username: e.target.value})} />
                        <TextField label="Password" type="password" fullWidth required onChange={e => setFormData({...formData, password: e.target.value})} />
                        <TextField label="Full Name" fullWidth required onChange={e => setFormData({...formData, full_name: e.target.value})} />
                        <FormControl fullWidth>
                            <InputLabel>Role</InputLabel>
                            <Select value={formData.role} label="Role" onChange={e => setFormData({...formData, role: e.target.value})}>
                                <MenuItem value="Manager">Manager</MenuItem>
                                <MenuItem value="Service Personnel">Service Personnel</MenuItem>
                                <MenuItem value="Superadmin">Superadmin</MenuItem>
                            </Select>
                        </FormControl>
                        <Button type="submit" variant="contained">Create</Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

const ItemsView = ({ user }) => {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => { loadItems(); }, []);
    const loadItems = async () => { const res = await api.get('/items'); setItems(res.data); };
    const handleSubmit = async (e) => { e.preventDefault(); await api.post('/items', formData); setOpen(false); loadItems(); };

    return (
        <Box>
             <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h5">Items</Typography>
                {['Manager', 'Superadmin'].includes(user.role) && <Button variant="contained" onClick={() => setOpen(true)}>Create Item</Button>}
            </Box>
            <Paper>
                <Table>
                    <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Name</TableCell><TableCell>Description</TableCell><TableCell>Managed By</TableCell></TableRow></TableHead>
                    <TableBody>
                        {items.map(i => (
                            <TableRow key={i.id}><TableCell>{i.id}</TableCell><TableCell>{i.name}</TableCell><TableCell>{i.description}</TableCell><TableCell>{i.manager_name}</TableCell></TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Paper>
             <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Create Item</DialogTitle>
                <DialogContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Name" fullWidth required onChange={e => setFormData({...formData, name: e.target.value})} />
                        <TextField label="Description" fullWidth multiline rows={3} onChange={e => setFormData({...formData, description: e.target.value})} />
                        <Button type="submit" variant="contained">Create</Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

const ComplaintsView = ({ user }) => {
    const [complaints, setComplaints] = useState([]);
    const [items, setItems] = useState([]);
    const [users, setUsers] = useState([]);
    const [open, setOpen] = useState(false);
    const [assignOpen, setAssignOpen] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [formData, setFormData] = useState({ item_id: '', description: '' });
    const [taskData, setTaskData] = useState({ assigned_to: '', notes: '' });

    useEffect(() => { loadComplaints(); loadItems(); if(['Manager', 'Superadmin'].includes(user.role)) loadUsers(); }, []);
    
    const loadComplaints = async () => { const res = await api.get('/complaints'); setComplaints(res.data); };
    const loadItems = async () => { const res = await api.get('/items'); setItems(res.data); };
    const loadUsers = async () => { const res = await api.get('/users'); setUsers(res.data); };

    const handleSubmit = async (e) => { e.preventDefault(); await api.post('/complaints', formData); setOpen(false); loadComplaints(); };
    
    const handleResolve = async (id) => { await api.put(`/complaints/${id}/status`, { status: 'Resolved' }); loadComplaints(); };
    
    const handleAssign = (complaint) => { setSelectedComplaint(complaint); setAssignOpen(true); };
    
    const submitTask = async (e) => { 
        e.preventDefault(); 
        await api.post('/tasks', { ...taskData, complaint_id: selectedComplaint.id }); 
        setAssignOpen(false); 
        alert("Task assigned!"); 
    };

    return (
        <Box>
             <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h5">Complaints</Typography>
                <Button variant="contained" onClick={() => setOpen(true)}>File Complaint</Button>
            </Box>
            <Paper>
                <Table>
                    <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Description</TableCell><TableCell>Item</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
                    <TableBody>
                        {complaints.map(c => (
                            <TableRow key={c.id}>
                                <TableCell>{c.id}</TableCell>
                                <TableCell>{c.description}</TableCell>
                                <TableCell>{c.item_name}</TableCell>
                                <TableCell>{c.status}</TableCell>
                                <TableCell>
                                    {['Manager', 'Superadmin'].includes(user.role) && (
                                        <>
                                            <Button size="small" onClick={() => handleAssign(c)}>Assign Task</Button>
                                            {c.status !== 'Resolved' && <Button size="small" color="success" onClick={() => handleResolve(c.id)}>Resolve</Button>}
                                        </>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Paper>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>File Complaint</DialogTitle>
                <DialogContent>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 300 }}>
                        <FormControl fullWidth>
                            <InputLabel>Item</InputLabel>
                            <Select label="Item" required onChange={e => setFormData({...formData, item_id: e.target.value})}>
                                {items.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Description" fullWidth multiline rows={3} required onChange={e => setFormData({...formData, description: e.target.value})} />
                        <Button type="submit" variant="contained">Submit</Button>
                    </Box>
                </DialogContent>
            </Dialog>

            <Dialog open={assignOpen} onClose={() => setAssignOpen(false)}>
                <DialogTitle>Assign Task for Complaint #{selectedComplaint?.id}</DialogTitle>
                <DialogContent>
                     <Box component="form" onSubmit={submitTask} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 300 }}>
                        <FormControl fullWidth>
                            <InputLabel>Assign To</InputLabel>
                            <Select label="Assign To" required onChange={e => setTaskData({...taskData, assigned_to: e.target.value})}>
                                {users.filter(u => u.role === 'Service Personnel').map(u => (
                                    <MenuItem key={u.id} value={u.id}>{u.full_name} ({u.username})</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField label="Notes/Instructions" fullWidth multiline rows={3} required onChange={e => setTaskData({...taskData, notes: e.target.value})} />
                        <Button type="submit" variant="contained">Assign</Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

const TasksView = () => {
    const [tasks, setTasks] = useState([]);

    useEffect(() => { loadTasks(); }, []);
    const loadTasks = async () => { const res = await api.get('/tasks'); setTasks(res.data); };

    const updateStatus = async (id, status) => {
        await api.put(`/tasks/${id}/status`, { status });
        loadTasks();
    };

    return (
        <Box>
            <Typography variant="h5" sx={{ mb: 2 }}>Tasks</Typography>
            <Paper>
                <Table>
                    <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Complaint</TableCell><TableCell>Notes</TableCell><TableCell>Assigned To</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
                    <TableBody>
                         {tasks.map(t => (
                            <TableRow key={t.id}>
                                <TableCell>{t.id}</TableCell>
                                <TableCell>{t.complaint_desc}</TableCell>
                                <TableCell>{t.notes}</TableCell>
                                <TableCell>{t.assignee_name}</TableCell>
                                <TableCell>{t.status}</TableCell>
                                <TableCell>
                                    {t.status !== 'Done' ? (
                                        <Select size="small" value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)}>
                                            <MenuItem value="Pending">Pending</MenuItem>
                                            <MenuItem value="In Progress">In Progress</MenuItem>
                                            <MenuItem value="Done">Done</MenuItem>
                                        </Select>
                                    ) : "Done"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Paper>
        </Box>
    );
};

const Dashboard = ({ user, setUser, toggleColorMode, mode }) => {
    const [tab, setTab] = useState(0);

    const handleLogout = async () => {
        await api.post('/logout');
        setUser(null);
    };

    // Determine tabs based on role
    const tabs = [];
    if (user.role === 'Superadmin') tabs.push({ label: 'Users', component: <UsersView /> });
    if (['Superadmin', 'Manager'].includes(user.role)) tabs.push({ label: 'Items', component: <ItemsView user={user} /> });
    tabs.push({ label: 'Complaints', component: <ComplaintsView user={user} /> });
    tabs.push({ label: 'Tasks', component: <TasksView /> });

    return (
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Complaint Management System
                    </Typography>
                    
                    <IconButton sx={{ ml: 1 }} onClick={toggleColorMode} color="inherit">
                        {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>

                    <Typography sx={{ mr: 2, ml: 2 }}>{user.full_name} ({user.role})</Typography>
                    <Button color="inherit" onClick={handleLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <Container sx={{ mt: 3 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                    <Tabs value={tab} onChange={(e, v) => setTab(v)}>
                        {tabs.map((t, i) => <Tab key={i} label={t.label} />)}
                    </Tabs>
                </Box>
                {tabs[tab] && tabs[tab].component}
            </Container>
        </Box>
    );
};

export default Dashboard;
