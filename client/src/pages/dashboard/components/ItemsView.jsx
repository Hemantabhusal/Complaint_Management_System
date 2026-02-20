import React, { useState, useEffect } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, TextField, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Dialog, DialogTitle, DialogContent, DialogActions, Divider, Avatar, Chip } from '@mui/material';
import { Add, Business } from '@mui/icons-material';
import api from '../../../api';

const ItemsView = ({ user }) => {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => { loadItems(); }, []);
    const loadItems = async () => { const res = await api.get('/items'); setItems(res.data); };
    const handleSubmit = async (e) => { 
        e.preventDefault(); 
        await api.post('/items', formData); 
        setOpen(false); 
        setFormData({ name: '', description: '' });
        loadItems(); 
    };

    return (
        <Box>
            <Card sx={{ mb: 3, background: (theme) => `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`, color: 'white' }}>
                <CardContent>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Asset Management</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>Track and manage organizational assets</Typography>
                        </Box>
                        {['Manager', 'Superadmin'].includes(user.role) && (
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
                                Add Item
                            </Button>
                        )}
                    </Stack>
                </CardContent>
            </Card>
            
            <TableContainer component={Paper} elevation={3}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                            <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Asset</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Manager</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map(i => (
                            <TableRow key={i.id} hover>
                                <TableCell>
                                    <Chip label={`#${i.id}`} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar sx={{ bgcolor: 'secondary.main' }}>
                                            <Business />
                                        </Avatar>
                                        <Typography variant="body2" fontWeight={600}>{i.name}</Typography>
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">{i.description}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip label={i.manager_name} size="small" color="primary" variant="outlined" />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography variant="h6" fontWeight={700}>Add New Asset</Typography>
                    <Typography variant="body2" color="text.secondary">Register a new item to track</Typography>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Box component="form" onSubmit={handleSubmit} id="item-form">
                        <Stack spacing={3}>
                            <TextField 
                                label="Asset Name" 
                                fullWidth 
                                required 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})} 
                            />
                            <TextField 
                                label="Description" 
                                fullWidth 
                                multiline 
                                rows={4} 
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})} 
                            />
                        </Stack>
                    </Box>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" form="item-form" variant="contained">Create Item</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ItemsView;
