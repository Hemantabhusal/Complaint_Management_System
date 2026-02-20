import React, { useState, useEffect } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, TextField, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Dialog, DialogTitle, DialogContent, DialogActions, Divider, Select, MenuItem, InputLabel, FormControl, Avatar, Chip } from '@mui/material';
import { Add, AdminPanelSettings, SupervisorAccount, EngineeringRounded } from '@mui/icons-material';
import api from '../../../api';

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
        setFormData({ username: '', password: '', full_name: '', role: 'Service Personnel' });
        loadUsers();
    };

    const getRoleIcon = (role) => {
        if (role === 'Superadmin') return <AdminPanelSettings fontSize="small" />;
        if (role === 'Manager') return <SupervisorAccount fontSize="small" />;
        return <EngineeringRounded fontSize="small" />;
    };

    const getRoleColor = (role) => {
        if (role === 'Superadmin') return 'error';
        if (role === 'Manager') return 'primary';
        return 'success';
    };

    return (
        <Box>
            <Card sx={{ mb: 3, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`, color: 'white' }}>
                <CardContent>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>User Management</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>Manage system users and permissions</Typography>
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
                            Add User
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
            
            <TableContainer component={Paper} elevation={3}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                            <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map(u => (
                            <TableRow key={u.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                <TableCell>
                                    <Chip label={`#${u.id}`} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main' }}>
                                            {u.username[0].toUpperCase()}
                                        </Avatar>
                                        <Box>
                                            <Typography variant="body2" fontWeight={600}>{u.full_name}</Typography>
                                            <Typography variant="caption" color="text.secondary">@{u.username}</Typography>
                                        </Box>
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        icon={getRoleIcon(u.role)} 
                                        label={u.role} 
                                        color={getRoleColor(u.role)} 
                                        size="small"
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography variant="h6" fontWeight={700}>Create New User</Typography>
                    <Typography variant="body2" color="text.secondary">Add a new user to the system</Typography>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Box component="form" onSubmit={handleSubmit} id="user-form">
                        <Stack spacing={3}>
                            <TextField 
                                label="Username" 
                                fullWidth 
                                required 
                                value={formData.username}
                                onChange={e => setFormData({...formData, username: e.target.value})} 
                            />
                            <TextField 
                                label="Password" 
                                type="password" 
                                fullWidth 
                                required 
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})} 
                            />
                            <TextField 
                                label="Full Name" 
                                fullWidth 
                                required 
                                value={formData.full_name}
                                onChange={e => setFormData({...formData, full_name: e.target.value})} 
                            />
                            <FormControl fullWidth>
                                <InputLabel>Role</InputLabel>
                                <Select 
                                    value={formData.role} 
                                    label="Role" 
                                    onChange={e => setFormData({...formData, role: e.target.value})}
                                >
                                    <MenuItem value="Service Personnel">
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <EngineeringRounded fontSize="small" />
                                            <span>Service Personnel</span>
                                        </Stack>
                                    </MenuItem>
                                    <MenuItem value="Manager">
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <SupervisorAccount fontSize="small" />
                                            <span>Manager</span>
                                        </Stack>
                                    </MenuItem>
                                    <MenuItem value="Superadmin">
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <AdminPanelSettings fontSize="small" />
                                            <span>Superadmin</span>
                                        </Stack>
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>
                    </Box>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" form="user-form" variant="contained">Create User</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default UsersView;
