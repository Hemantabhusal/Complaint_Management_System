import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Stack, Typography, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Select, MenuItem, Chip, Avatar, Snackbar } from '@mui/material';
import { TaskAlt, CheckCircle, HourglassEmpty, PendingActions } from '@mui/icons-material';
import api from '../../../api';

const TasksView = () => {
    const [tasks, setTasks] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });

    useEffect(() => { loadTasks(); }, []);
    const loadTasks = async () => { const res = await api.get('/tasks'); setTasks(res.data); };

    const updateStatus = async (id, status) => {
        await api.put(`/tasks/${id}/status`, { status });
        loadTasks();
        setSnackbar({ open: true, message: `Task status updated to ${status}!` });
    };

    const getStatusColor = (status) => {
        if (status === 'Done') return 'success';
        if (status === 'In Progress') return 'info';
        return 'default';
    };

    const getStatusIcon = (status) => {
        if (status === 'Done') return <CheckCircle fontSize="small" />;
        if (status === 'In Progress') return <HourglassEmpty fontSize="small" />;
        return <PendingActions fontSize="small" />;
    };

    return (
        <Box>
            <Card sx={{ mb: 3, background: (theme) => `linear-gradient(135deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`, color: 'white' }}>
                <CardContent>
                    <Stack direction="row" alignItems="center" spacing={2}>
                        <Avatar sx={{ width: 56, height: 56, bgcolor: 'rgba(255,255,255,0.2)' }}>
                            <TaskAlt sx={{ fontSize: 32 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Task Management</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>Monitor and update task progress</Typography>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
            
            <TableContainer component={Paper} elevation={3}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                            <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Complaint</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Instructions</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Assigned To</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                         {tasks.map(t => (
                            <TableRow key={t.id} hover>
                                <TableCell>
                                    <Chip label={`#${t.id}`} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" sx={{ maxWidth: 200 }}>{t.complaint_desc}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" color="text.secondary">{t.notes}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Avatar sx={{ width: 28, height: 28, bgcolor: 'success.main', fontSize: '0.75rem' }}>
                                            {t.assignee_name[0].toUpperCase()}
                                        </Avatar>
                                        <Typography variant="body2">{t.assignee_name}</Typography>
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        icon={getStatusIcon(t.status)}
                                        label={t.status} 
                                        color={getStatusColor(t.status)} 
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    {t.status !== 'Done' ? (
                                        <Select 
                                            size="small" 
                                            value={t.status} 
                                            onChange={(e) => updateStatus(t.id, e.target.value)}
                                            sx={{ minWidth: 140 }}
                                        >
                                            <MenuItem value="Pending">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <PendingActions fontSize="small" />
                                                    <span>Pending</span>
                                                </Stack>
                                            </MenuItem>
                                            <MenuItem value="In Progress">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <HourglassEmpty fontSize="small" />
                                                    <span>In Progress</span>
                                                </Stack>
                                            </MenuItem>
                                            <MenuItem value="Done">
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <CheckCircle fontSize="small" />
                                                    <span>Done</span>
                                                </Stack>
                                            </MenuItem>
                                        </Select>
                                    ) : (
                                        <Chip icon={<CheckCircle />} label="Completed" color="success" size="small" />
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
            />
        </Box>
    );
};

export default TasksView;
