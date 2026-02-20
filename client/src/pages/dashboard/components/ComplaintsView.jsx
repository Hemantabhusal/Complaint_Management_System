import React, { useState, useEffect } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, TextField, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Dialog, DialogTitle, DialogContent, DialogActions, Divider, Select, MenuItem, InputLabel, FormControl, Avatar, Chip, Snackbar } from '@mui/material';
import { Add, Assignment, CheckCircle, PendingActions } from '@mui/icons-material';
import api from '../../../api';

const ComplaintsView = ({ user }) => {
    const [complaints, setComplaints] = useState([]);
    const [items, setItems] = useState([]);
    const [users, setUsers] = useState([]);
    const [open, setOpen] = useState(false);
    const [assignOpen, setAssignOpen] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [formData, setFormData] = useState({ item_id: '', description: '' });
    const [taskData, setTaskData] = useState({ assigned_to: '', notes: '' });
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });

    useEffect(() => { loadComplaints(); loadItems(); if(['Manager', 'Superadmin'].includes(user.role)) loadUsers(); }, []);
    
    const loadComplaints = async () => { const res = await api.get('/complaints'); setComplaints(res.data); };
    const loadItems = async () => { const res = await api.get('/items'); setItems(res.data); };
    const loadUsers = async () => { const res = await api.get('/users'); setUsers(res.data); };

    const handleSubmit = async (e) => { 
        e.preventDefault(); 
        await api.post('/complaints', formData); 
        setOpen(false); 
        setFormData({ item_id: '', description: '' });
        loadComplaints(); 
        setSnackbar({ open: true, message: 'Complaint filed successfully!' });
    };
    
    const handleResolve = async (id) => { 
        await api.put(`/complaints/${id}/status`, { status: 'Resolved' }); 
        loadComplaints(); 
        setSnackbar({ open: true, message: 'Complaint marked as resolved!' });
    };
    
    const handleAssign = (complaint) => { setSelectedComplaint(complaint); setAssignOpen(true); };
    
    const submitTask = async (e) => { 
        e.preventDefault(); 
        await api.post('/tasks', { ...taskData, complaint_id: selectedComplaint.id }); 
        setAssignOpen(false); 
        setTaskData({ assigned_to: '', notes: '' });
        setSnackbar({ open: true, message: 'Task assigned successfully!' });
    };

    const getStatusColor = (status) => {
        if (status === 'Resolved') return 'success';
        if (status === 'Open') return 'warning';
        return 'default';
    };

    const getStatusIcon = (status) => {
        if (status === 'Resolved') return <CheckCircle fontSize="small" />;
        return <PendingActions fontSize="small" />;
    };

    return (
        <Box>
            <Card sx={{ mb: 3, background: (theme) => `linear-gradient(135deg, ${theme.palette.warning.main}, ${theme.palette.warning.dark})`, color: 'white' }}>
                <CardContent>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Complaints</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>Track and manage all complaints</Typography>
                        </Box>
                        <Button 
                            variant="contained" 
                            startIcon={<Add />}
                            onClick={() => setOpen(true)}
                            sx={{ 
                                bgcolor: 'rgba(255,255,255,0.2)', 
                                backdropFilter: 'blur(10px)',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                            }}
                        >
                            File Complaint
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
            
            <TableContainer component={Paper} elevation={3}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                            <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Asset</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {complaints.map(c => (
                            <TableRow key={c.id} hover>
                                <TableCell>
                                    <Chip label={`#${c.id}`} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2">{c.description}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip label={c.item_name} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        icon={getStatusIcon(c.status)}
                                        label={c.status} 
                                        color={getStatusColor(c.status)} 
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    {['Manager', 'Superadmin'].includes(user.role) && (
                                        <Stack direction="row" spacing={1}>
                                            <Button 
                                                size="small" 
                                                variant="outlined"
                                                startIcon={<Assignment />}
                                                onClick={() => handleAssign(c)}
                                            >
                                                Assign
                                            </Button>
                                            {c.status !== 'Resolved' && (
                                                <Button 
                                                    size="small" 
                                                    variant="contained"
                                                    color="success" 
                                                    startIcon={<CheckCircle />}
                                                    onClick={() => handleResolve(c.id)}
                                                >
                                                    Resolve
                                                </Button>
                                            )}
                                        </Stack>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography variant="h6" fontWeight={700}>File New Complaint</Typography>
                    <Typography variant="body2" color="text.secondary">Report an issue with an asset</Typography>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Box component="form" onSubmit={handleSubmit} id="complaint-form">
                        <Stack spacing={3}>
                            <FormControl fullWidth>
                                <InputLabel>Select Asset</InputLabel>
                                <Select 
                                    label="Select Asset" 
                                    required 
                                    value={formData.item_id}
                                    onChange={e => setFormData({...formData, item_id: e.target.value})}
                                >
                                    {items.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                            <TextField 
                                label="Complaint Description" 
                                fullWidth 
                                multiline 
                                rows={4} 
                                required 
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})} 
                            />
                        </Stack>
                    </Box>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" form="complaint-form" variant="contained">Submit Complaint</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography variant="h6" fontWeight={700}>Assign Task</Typography>
                    <Typography variant="body2" color="text.secondary">Complaint #{selectedComplaint?.id}: {selectedComplaint?.description}</Typography>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Box component="form" onSubmit={submitTask} id="task-form">
                        <Stack spacing={3}>
                            <FormControl fullWidth>
                                <InputLabel>Assign To</InputLabel>
                                <Select 
                                    label="Assign To" 
                                    required 
                                    value={taskData.assigned_to}
                                    onChange={e => setTaskData({...taskData, assigned_to: e.target.value})}
                                >
                                    {users.filter(u => u.role === 'Service Personnel').map(u => (
                                        <MenuItem key={u.id} value={u.id}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Avatar sx={{ width: 24, height: 24, bgcolor: 'success.main', fontSize: '0.75rem' }}>
                                                    {u.username[0].toUpperCase()}
                                                </Avatar>
                                                <span>{u.full_name} (@{u.username})</span>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField 
                                label="Task Instructions" 
                                fullWidth 
                                multiline 
                                rows={4} 
                                required 
                                value={taskData.notes}
                                onChange={e => setTaskData({...taskData, notes: e.target.value})} 
                            />
                        </Stack>
                    </Box>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
                    <Button type="submit" form="task-form" variant="contained">Assign Task</Button>
                </DialogActions>
            </Dialog>

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
            />
        </Box>
    );
};

export default ComplaintsView;
