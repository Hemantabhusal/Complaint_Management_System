import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert, Stack, Divider } from '@mui/material';
import { Business, Lock, Person } from '@mui/icons-material';
import api from '../api';

const Login = ({ setUser }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/login', { username, password });
            setUser(res.data.user);
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center',
            background: (theme) => theme.palette.mode === 'light' 
                ? 'linear-gradient(135deg, #0A2463 0%, #1E3A8A 50%, #06BEE1 100%)'
                : 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
        }}>
            <Container maxWidth="sm">
                <Paper 
                    elevation={24} 
                    sx={{ 
                        p: 5, 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        backdropFilter: 'blur(10px)',
                        background: (theme) => theme.palette.mode === 'light'
                            ? 'rgba(255, 255, 255, 0.95)'
                            : 'rgba(30, 41, 59, 0.95)',
                    }}
                >
                    <Box sx={{ 
                        width: 80, 
                        height: 80, 
                        borderRadius: '20px',
                        background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 3,
                        boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                    }}>
                        <Business sx={{ fontSize: 48, color: 'white' }} />
                    </Box>
                    
                    <Typography component="h1" variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
                        Welcome Back
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                        Sign in to access your dashboard
                    </Typography>
                    
                    <Box component="form" onSubmit={handleLogin} sx={{ width: '100%' }}>
                        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
                        
                        <Stack spacing={3}>
                            <TextField
                                required
                                fullWidth
                                label="Username"
                                autoFocus
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                InputProps={{
                                    startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />,
                                }}
                            />
                            <TextField
                                required
                                fullWidth
                                label="Password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                InputProps={{
                                    startAdornment: <Lock sx={{ mr: 1, color: 'text.secondary' }} />,
                                }}
                            />
                            
                            <Button 
                                type="submit" 
                                fullWidth 
                                variant="contained" 
                                size="large"
                                disabled={loading}
                                sx={{ 
                                    mt: 2, 
                                    py: 1.5,
                                    fontSize: '1.1rem',
                                    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                                    '&:hover': {
                                        background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                                    }
                                }}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </Button>
                        </Stack>
                        
                        <Divider sx={{ my: 3 }} />
                        
                        <Typography variant="caption" color="text.secondary" align="center" display="block">
                            Default: admin / admin123
                        </Typography>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;
