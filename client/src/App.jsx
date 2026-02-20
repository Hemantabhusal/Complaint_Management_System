import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/dashboard/Dashboard';
import api from './api';
import { CircularProgress, Box, ThemeProvider, createTheme, CssBaseline } from '@mui/material';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('themeMode') || 'light';
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  const checkAuth = async () => {
    try {
      const res = await api.get('/me');
      setUser(res.data);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { 
            main: mode === 'light' ? '#0A2463' : '#3D5A80',
            light: mode === 'light' ? '#1E3A8A' : '#5B7FA8',
            dark: mode === 'light' ? '#051230' : '#2A3F5F'
          },
          secondary: { 
            main: mode === 'light' ? '#06BEE1' : '#00D4FF',
            light: mode === 'light' ? '#38CFEF' : '#33DDFF',
          },
          background: {
             default: mode === 'light' ? '#F8FAFC' : '#0F172A',
             paper: mode === 'light' ? '#FFFFFF' : '#1E293B',
          },
          success: { main: mode === 'light' ? '#10B981' : '#34D399' },
          warning: { main: mode === 'light' ? '#F59E0B' : '#FBBF24' },
          error: { main: mode === 'light' ? '#EF4444' : '#F87171' },
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          h4: { fontWeight: 700, letterSpacing: '-0.5px' },
          h5: { fontWeight: 600, letterSpacing: '-0.3px' },
          h6: { fontWeight: 600 },
          button: { textTransform: 'none', fontWeight: 600 },
        },
        shape: { borderRadius: 12 },
        shadows: [
          'none',
          '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
          '0 25px 50px -12px rgb(0 0 0 / 0.25)',
          ...Array(18).fill('0 25px 50px -12px rgb(0 0 0 / 0.25)'),
        ],
        components: {
          MuiButton: {
            styleOverrides: {
              root: { borderRadius: 8, padding: '10px 24px', boxShadow: 'none' },
              contained: { boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: { backgroundImage: 'none' },
            },
          },
        },
      }),
    [mode],
  );

  const toggleColorMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  if (loading) return <Box sx={{display: 'flex', justifyContent: 'center', mt: 5}}><CircularProgress /></Box>;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/dashboard" />} />
          <Route 
            path="/dashboard/*" 
            element={user ? <Dashboard user={user} setUser={setUser} toggleColorMode={toggleColorMode} mode={mode} /> : <Navigate to="/login" />} 
          />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;