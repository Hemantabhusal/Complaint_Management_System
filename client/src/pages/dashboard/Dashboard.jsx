import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, Divider, Avatar, Menu, MenuItem, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Stack, Paper } from '@mui/material';
import { Brightness4, Brightness7, Person, Work, Assignment, TaskAlt, Business, Dashboard as DashboardIcon, ArrowBack, Window } from '@mui/icons-material';
import api from '../../api';
import AnalyticsView from './components/AnalyticsView';
import UsersView from './components/UsersView';
import ItemsView from './components/ItemsView';
import ComplaintsView from './components/ComplaintsView';
import TasksView from './components/TasksView';

const Dashboard = ({ user, setUser, toggleColorMode, mode }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(false); // Default collapsed
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const [userMenuAnchor, setUserMenuAnchor] = useState(null);

    const handleUserMenuOpen = (e) => {
        setUserMenuAnchor(e.currentTarget);
    };

    const handleUserMenuClose = () => {
        setUserMenuAnchor(null);
    };

    const handleLogoutClick = () => {
        handleUserMenuClose();
        setLogoutDialogOpen(true);
    };

    const handleLogoutConfirm = async () => {
        setLogoutDialogOpen(false);
        await api.post('/logout');
        setUser(null);
    };

    const handleLogoutCancel = () => {
        setLogoutDialogOpen(false);
    };

    const handleNavClick = (index) => {
        setActiveTab(index);
    };

    // Determine navigation items based on role
    const navItems = [];
    navItems.push({ label: 'Analytics', icon: <DashboardIcon />, component: <AnalyticsView /> });
    if (user.role === 'Superadmin') navItems.push({ label: 'Users', icon: <Person />, component: <UsersView /> });
    if (['Superadmin', 'Manager'].includes(user.role)) navItems.push({ label: 'Items', icon: <Work />, component: <ItemsView user={user} /> });
    navItems.push({ label: 'Complaints', icon: <Assignment />, component: <ComplaintsView user={user} /> });
    navItems.push({ label: 'Tasks', icon: <TaskAlt />, component: <TasksView /> });

    const SIDEBAR_WIDTH = 280;
    const SIDEBAR_COLLAPSED_WIDTH = 80;

    return (
        <Box sx={{ height: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Top AppBar */}
            <AppBar 
                position="sticky" 
                elevation={0}
                sx={{ 
                    background: (theme) => theme.palette.mode === 'light'
                        ? 'linear-gradient(135deg, #0A2463 0%, #1E3A8A 100%)'
                        : 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
                    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                    zIndex: 1200,
                }}
            >
                <Toolbar sx={{ py: 1 }}>
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ flexGrow: 1 }}>
                        <Avatar 
                            sx={{ 
                                width: 42, 
                                height: 42, 
                                background: 'linear-gradient(135deg, #06BEE1, #00D4FF)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                            }}
                        >
                            <Business />
                        </Avatar>
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                                Complaint Management
                            </Typography>
                            <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                Enterprise Solution
                            </Typography>
                        </Box>
                    </Stack>
                    
                    <Stack direction="row" spacing={2} alignItems="center">
                        <IconButton 
                            onClick={toggleColorMode} 
                            sx={{ 
                                bgcolor: 'rgba(255,255,255,0.1)', 
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                                color: 'white'
                            }}
                        >
                            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
                        </IconButton>
                    </Stack>
                </Toolbar>
            </AppBar>

            {/* Main Content with Sidebar */}
            <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                {/* Sidebar Navigation */}
                <Paper
                    elevation={0}
                    sx={{
                        width: sidebarOpen ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED_WIDTH,
                        transition: 'width 0.3s ease',
                        borderRight: (theme) => `1px solid ${theme.palette.divider}`,
                        overflow: 'hidden',
                        flexShrink: 0,
                        bgcolor: (theme) => theme.palette.mode === 'light' ? '#FAFBFC' : '#0F172A',
                        display: 'flex',
                        flexDirection: 'column',
                        pt: '4px',
                    }}>
                    {/* Sidebar Header with Collapse Button */}
                    {sidebarOpen && (
                        <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
                            <IconButton
                                onClick={() => setSidebarOpen(false)}
                                size="small"
                                sx={{
                                    bgcolor: 'action.hover',
                                    '&:hover': { bgcolor: 'action.selected' },
                                }}
                                title="Collapse sidebar"
                            >
                                <ArrowBack fontSize="small" />
                            </IconButton>
                        </Box>
                    )}

                    {/* Navigation Items */}
                    <Stack spacing={0.5} sx={{ px: 1, pb: 1, overflow: 'auto' }}>
                        {navItems.map((item, index) => (
                            <Paper
                                key={index}
                                elevation={activeTab === index ? 3 : 0}
                                onClick={() => handleNavClick(index)}
                                sx={{
                                    p: 1.5,
                                    cursor: 'pointer',
                                    borderRadius: 2,
                                    bgcolor: activeTab === index ? (theme) => theme.palette.primary.main : 'transparent',
                                    color: activeTab === index ? 'white' : 'text.primary',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        bgcolor: activeTab === index 
                                            ? (theme) => theme.palette.primary.dark 
                                            : (theme) => theme.palette.action.hover,
                                    },
                                    display: 'flex',
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 1,
                                    justifyContent: sidebarOpen ? 'flex-start' : 'center',
                                }}
                                title={!sidebarOpen ? item.label : ''}
                            >
                                <Box 
                                    sx={{ 
                                        display: 'flex', 
                                        alignItems: 'center',
                                        color: activeTab === index ? 'white' : (theme) => theme.palette.text.secondary,
                                        fontSize: '1.25rem',
                                        flexShrink: 0
                                    }}
                                >
                                    {item.icon}
                                </Box>
                                {sidebarOpen && (
                                    <Typography variant="body2" fontWeight={500} noWrap>
                                        {item.label}
                                    </Typography>
                                )}
                            </Paper>
                        ))}
                    </Stack>

                    {/* Spacer */}
                    <Box sx={{ flex: 1 }} />

                    {/* Sidebar Footer */}
                    <Stack spacing={0.5} sx={{ p: 1, borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
                        {/* User Profile Card */}
                        <Paper
                            onClick={handleUserMenuOpen}
                            sx={{
                                p: 1.5,
                                bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.02)' : 'rgba(255, 255, 255, 0.05)',
                                borderRadius: 2,
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 1,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    bgcolor: (theme) => theme.palette.action.hover,
                                    transform: 'translateY(-2px)',
                                },
                            }}
                            title="User menu"
                        >
                            <Avatar 
                                sx={{ 
                                    width: 40, 
                                    height: 40, 
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    flexShrink: 0,
                                }}
                            >
                                {user.username[0].toUpperCase()}
                            </Avatar>
                            {sidebarOpen && (
                                <Box sx={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                                    <Typography variant="caption" fontWeight={600} display="block" noWrap>
                                        {user.username}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" display="block" noWrap fontSize="0.7rem">
                                        {user.role}
                                    </Typography>
                                </Box>
                            )}
                        </Paper>

                        {/* User Menu Popup */}
                        <Menu
                            anchorEl={userMenuAnchor}
                            open={Boolean(userMenuAnchor)}
                            onClose={handleUserMenuClose}
                            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                            transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        >
                            <MenuItem disabled>
                                <Typography variant="body2" fontWeight={600}>
                                    {user.full_name}
                                </Typography>
                            </MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogoutClick} sx={{ color: 'error.main' }}>
                                Logout
                            </MenuItem>
                        </Menu>

                        {/* Expand/Collapse Button */}
                        <IconButton
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            size="small"
                            sx={{
                                width: '100%',
                                bgcolor: 'action.hover',
                                borderRadius: 2,
                                '&:hover': { bgcolor: 'action.selected' },
                            }}
                            title={sidebarOpen ? 'Collapse' : 'Expand'}
                        >
                            <Window sx={{ fontSize: '1.25rem' }} />
                        </IconButton>
                    </Stack>
                </Paper>

                {/* Logout Confirmation Dialog */}
                <Dialog 
                    open={logoutDialogOpen} 
                    onClose={handleLogoutCancel}
                    PaperProps={{
                        sx: {
                            borderRadius: 2,
                            minWidth: 300,
                        }
                    }}
                >
                    <DialogTitle sx={{ pb: 1 }}>
                        <Typography variant="h6" fontWeight={700}>
                            Confirm Logout
                        </Typography>
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ py: 3 }}>
                        <Typography color="text.secondary">
                            Are you sure you want to logout? You will need to sign in again to access your account.
                        </Typography>
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2.5, gap: 1 }}>
                        <Button variant="outlined" onClick={handleLogoutCancel}>
                            Cancel
                        </Button>
                        <Button 
                            variant="contained" 
                            color="error" 
                            onClick={handleLogoutConfirm}
                        >
                            Logout
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Main Content Area */}
                <Container 
                    maxWidth={false}
                    sx={{ 
                        flex: 1, 
                        py: 4, 
                        px: 4,
                        overflow: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {navItems[activeTab] && navItems[activeTab].component}
                </Container>
            </Box>
        </Box>
    );
};

export default Dashboard;
