import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Stack, Typography, Avatar, LinearProgress, Grid, Chip } from '@mui/material';
import { TrendingUp, Group, Inventory, ReportProblem, Build } from '@mui/icons-material';
import api from '../../../api';
import MonthlyTrendsChart from './MonthlyTrendsChart';

const AnalyticsView = () => {
    const [stats, setStats] = useState({
        users: [],
        items: [],
        complaints: [],
        tasks: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        try {
            const [usersRes, itemsRes, complaintsRes, tasksRes] = await Promise.all([
                api.get('/users').catch(() => ({ data: [] })),
                api.get('/items'),
                api.get('/complaints'),
                api.get('/tasks')
            ]);
            setStats({
                users: usersRes.data,
                items: itemsRes.data,
                complaints: complaintsRes.data,
                tasks: tasksRes.data
            });
        } catch (err) {
            console.error('Error loading stats:', err);
        } finally {
            setLoading(false);
        }
    };

    const getComplaintStats = () => {
        const open = stats.complaints.filter(c => c.status === 'Open').length;
        const resolved = stats.complaints.filter(c => c.status === 'Resolved').length;
        return { open, resolved, total: stats.complaints.length };
    };

    const getTaskStats = () => {
        const pending = stats.tasks.filter(t => t.status === 'Pending').length;
        const inProgress = stats.tasks.filter(t => t.status === 'In Progress').length;
        const done = stats.tasks.filter(t => t.status === 'Done').length;
        return { pending, inProgress, done, total: stats.tasks.length };
    };

    const getUserStats = () => {
        const superadmin = stats.users.filter(u => u.role === 'Superadmin').length;
        const managers = stats.users.filter(u => u.role === 'Manager').length;
        const personnel = stats.users.filter(u => u.role === 'Service Personnel').length;
        return { superadmin, managers, personnel, total: stats.users.length };
    };

    const complaintStats = getComplaintStats();
    const taskStats = getTaskStats();
    const userStats = getUserStats();

    const StatCard = ({ title, value, icon: Icon, color, gradient, subtitle, progress }) => (
        <Card 
            elevation={3}
            sx={{ 
                height: '100%',
                background: gradient,
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -50,
                    right: -50,
                    width: 150,
                    height: 150,
                    borderRadius: '50%',
                    bgcolor: 'rgba(255,255,255,0.1)',
                }
            }}
        >
            <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box>
                        <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5, fontWeight: 500 }}>
                            {title}
                        </Typography>
                        <Typography variant="h3" fontWeight={700}>
                            {value}
                        </Typography>
                        {subtitle && (
                            <Typography variant="caption" sx={{ opacity: 0.8, mt: 0.5, display: 'block' }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Avatar 
                        sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            width: 56, 
                            height: 56,
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        <Icon sx={{ fontSize: 30 }} />
                    </Avatar>
                </Stack>
                {progress !== undefined && (
                    <Box>
                        <LinearProgress 
                            variant="determinate" 
                            value={progress} 
                            sx={{ 
                                height: 6, 
                                borderRadius: 3,
                                bgcolor: 'rgba(255,255,255,0.2)',
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: 'rgba(255,255,255,0.9)'
                                }
                            }} 
                        />
                        <Typography variant="caption" sx={{ opacity: 0.9, mt: 0.5, display: 'block' }}>
                            {progress.toFixed(0)}% Complete
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    );

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Stack alignItems="center" spacing={2}>
                    <LinearProgress sx={{ width: 200 }} />
                    <Typography color="text.secondary">Loading analytics...</Typography>
                </Stack>
            </Box>
        );
    }

    const taskCompletionRate = taskStats.total > 0 ? (taskStats.done / taskStats.total) * 100 : 0;
    const complaintResolutionRate = complaintStats.total > 0 ? (complaintStats.resolved / complaintStats.total) * 100 : 0;

    return (
        <Box>
            <Card sx={{ mb: 4, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`, color: 'white' }}>
                <CardContent sx={{ py: 4 }}>
                    <Stack direction="row" alignItems="center" spacing={3}>
                        <Avatar sx={{ width: 72, height: 72, bgcolor: 'rgba(255,255,255,0.2)' }}>
                            <TrendingUp sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700} mb={0.5}>
                                Analytics Dashboard
                            </Typography>
                            <Typography variant="body1" sx={{ opacity: 0.9 }}>
                                Real-time insights and performance metrics
                            </Typography>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Users"
                        value={userStats.total}
                        icon={Group}
                        gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                        subtitle={`${userStats.managers} Managers, ${userStats.personnel} Personnel`}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Assets"
                        value={stats.items.length}
                        icon={Inventory}
                        gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
                        subtitle="Managed items"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Complaints"
                        value={complaintStats.total}
                        icon={ReportProblem}
                        gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
                        subtitle={`${complaintStats.open} Open, ${complaintStats.resolved} Resolved`}
                        progress={complaintResolutionRate}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Tasks"
                        value={taskStats.total}
                        icon={Build}
                        gradient="linear-gradient(135deg, #30cfd0 0%, #330867 100%)"
                        subtitle={`${taskStats.done} Completed`}
                        progress={taskCompletionRate}
                    />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>
                                Complaint Status
                            </Typography>
                            <Stack spacing={2}>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Open</Typography>
                                        <Chip label={complaintStats.open} color="warning" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={complaintStats.total > 0 ? (complaintStats.open / complaintStats.total) * 100 : 0}
                                        color="warning"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Resolved</Typography>
                                        <Chip label={complaintStats.resolved} color="success" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={complaintStats.total > 0 ? (complaintStats.resolved / complaintStats.total) * 100 : 0}
                                        color="success"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>
                                Task Progress
                            </Typography>
                            <Stack spacing={2}>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Pending</Typography>
                                        <Chip label={taskStats.pending} color="default" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={taskStats.total > 0 ? (taskStats.pending / taskStats.total) * 100 : 0}
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">In Progress</Typography>
                                        <Chip label={taskStats.inProgress} color="info" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={taskStats.total > 0 ? (taskStats.inProgress / taskStats.total) * 100 : 0}
                                        color="info"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Done</Typography>
                                        <Chip label={taskStats.done} color="success" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={taskStats.total > 0 ? (taskStats.done / taskStats.total) * 100 : 0}
                                        color="success"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={3}>
                                User Distribution
                            </Typography>
                            <Stack spacing={2}>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Superadmin</Typography>
                                        <Chip label={userStats.superadmin} color="error" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={userStats.total > 0 ? (userStats.superadmin / userStats.total) * 100 : 0}
                                        color="error"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Managers</Typography>
                                        <Chip label={userStats.managers} color="primary" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={userStats.total > 0 ? (userStats.managers / userStats.total) * 100 : 0}
                                        color="primary"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                                <Box>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography variant="body2" color="text.secondary">Service Personnel</Typography>
                                        <Chip label={userStats.personnel} color="success" size="small" />
                                    </Stack>
                                    <LinearProgress 
                                        variant="determinate" 
                                        value={userStats.total > 0 ? (userStats.personnel / userStats.total) * 100 : 0}
                                        color="success"
                                        sx={{ height: 8, borderRadius: 2 }}
                                    />
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Monthly Trends Graph */}
            <Card elevation={3} sx={{ mt: 4 }}>
                <CardContent>
                    <MonthlyTrendsChart complaints={stats.complaints} tasks={stats.tasks} />
                </CardContent>
            </Card>
        </Box>
    );
};

export default AnalyticsView;
