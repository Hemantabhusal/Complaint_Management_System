import React, { useState } from 'react';
import { Box, Card, Stack, Typography, IconButton, Divider, Grid, Paper } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';

const MonthlyTrendsChart = ({ complaints, tasks }) => {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    const getMonthlyData = (year) => {
        const monthsData = {};
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        // Initialize all 12 months for the selected year
        for (let month = 0; month < 12; month++) {
            const key = `${year}-${String(month + 1).padStart(2, '0')}`;
            monthsData[key] = { 
                month: monthNames[month], 
                fullMonth: `${monthNames[month]} ${year}`,
                complaints: 0, 
                tasks: 0 
            };
        }

        // Aggregate complaints by month for the selected year
        complaints.forEach(c => {
            if (c.created_at) {
                const date = new Date(c.created_at);
                if (date.getFullYear() === year) {
                    const key = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    if (monthsData[key]) {
                        monthsData[key].complaints++;
                    }
                }
            }
        });

        // Aggregate tasks by month for the selected year
        tasks.forEach(t => {
            if (t.created_at) {
                const date = new Date(t.created_at);
                if (date.getFullYear() === year) {
                    const key = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    if (monthsData[key]) {
                        monthsData[key].tasks++;
                    }
                }
            }
        });

        return Object.values(monthsData);
    };

    const monthlyData = getMonthlyData(selectedYear);
    const maxValue = Math.max(
        ...monthlyData.map(d => Math.max(d.complaints, d.tasks)),
        1
    );

    const handlePreviousYear = () => setSelectedYear(prev => prev - 1);
    const handleNextYear = () => setSelectedYear(prev => prev + 1);
    const currentYear = new Date().getFullYear();

    return (
        <Box>
            {/* Header with Title and Year Navigator */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Box>
                    <Typography variant="h6" fontWeight={600}>
                        Monthly Activity Trends
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Complaints and tasks overview
                    </Typography>
                </Box>

                {/* Year Navigator - Top Right */}
                <Stack direction="row" alignItems="center" spacing={1} sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 0.75 }}>
                    <IconButton 
                        onClick={handlePreviousYear}
                        size="small"
                        sx={{ 
                            '&:hover': { bgcolor: 'action.selected' }
                        }}
                        title="Previous year"
                    >
                        <ArrowBack fontSize="small" />
                    </IconButton>
                    
                    <Typography variant="body2" fontWeight={700} sx={{ minWidth: 45, textAlign: 'center' }}>
                        {selectedYear}
                    </Typography>
                    
                    <IconButton 
                        onClick={handleNextYear}
                        size="small"
                        disabled={selectedYear >= currentYear}
                        sx={{ 
                            '&:hover': { bgcolor: 'action.selected' },
                            '&.Mui-disabled': { opacity: 0.5 }
                        }}
                        title="Next year"
                    >
                        <ArrowForward fontSize="small" />
                    </IconButton>
                </Stack>
            </Stack>

            {/* Legend */}
            <Stack direction="row" spacing={4} justifyContent="center" mb={3}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 16, height: 16, bgcolor: 'warning.main', borderRadius: 1 }} />
                    <Typography variant="caption" color="text.secondary">Complaints</Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 16, height: 16, bgcolor: 'success.main', borderRadius: 1 }} />
                    <Typography variant="caption" color="text.secondary">Tasks</Typography>
                </Stack>
            </Stack>

            {/* Chart */}
            <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 300, px: 2, overflowX: 'auto' }}>
                {monthlyData.map((data, index) => {
                    const complaintHeight = maxValue > 0 ? (data.complaints / maxValue) * 100 : 0;
                    const taskHeight = maxValue > 0 ? (data.tasks / maxValue) * 100 : 0;
                    
                    return (
                        <Stack key={index} alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 60 }}>
                            <Stack direction="row" spacing={0.5} alignItems="flex-end" sx={{ height: 250 }}>
                                {/* Complaints Bar */}
                                <Box
                                    sx={{
                                        width: 24,
                                        height: `${Math.max(complaintHeight, 2)}%`,
                                        bgcolor: 'warning.main',
                                        borderRadius: '6px 6px 0 0',
                                        position: 'relative',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            opacity: 0.8,
                                            transform: 'translateY(-4px)',
                                        },
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'center',
                                        pt: 0.5,
                                    }}
                                    title={`${data.fullMonth}: ${data.complaints} complaints`}
                                >
                                    {data.complaints > 0 && (
                                        <Typography variant="caption" fontWeight={600} color="white" sx={{ fontSize: '0.65rem' }}>
                                            {data.complaints}
                                        </Typography>
                                    )}
                                </Box>
                                
                                {/* Tasks Bar */}
                                <Box
                                    sx={{
                                        width: 24,
                                        height: `${Math.max(taskHeight, 2)}%`,
                                        bgcolor: 'success.main',
                                        borderRadius: '6px 6px 0 0',
                                        position: 'relative',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            opacity: 0.8,
                                            transform: 'translateY(-4px)',
                                        },
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'center',
                                        pt: 0.5,
                                    }}
                                    title={`${data.fullMonth}: ${data.tasks} tasks`}
                                >
                                    {data.tasks > 0 && (
                                        <Typography variant="caption" fontWeight={600} color="white" sx={{ fontSize: '0.65rem' }}>
                                            {data.tasks}
                                        </Typography>
                                    )}
                                </Box>
                            </Stack>
                            
                            {/* Month Label */}
                            <Typography 
                                variant="caption" 
                                color="text.secondary" 
                                fontWeight={600}
                                sx={{ fontSize: '0.7rem' }}
                            >
                                {data.month}
                            </Typography>
                        </Stack>
                    );
                })}
            </Box>

            {/* Summary Stats */}
            <Divider sx={{ my: 3 }} />
            <Grid container spacing={2}>
                <Grid item xs={6}>
                    <Paper sx={{ p: 2, bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                        <Typography variant="caption">Total Complaints in {selectedYear}</Typography>
                        <Typography variant="h5" fontWeight={700}>
                            {monthlyData.reduce((sum, m) => sum + m.complaints, 0)}
                        </Typography>
                    </Paper>
                </Grid>
                <Grid item xs={6}>
                    <Paper sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
                        <Typography variant="caption">Total Tasks in {selectedYear}</Typography>
                        <Typography variant="h5" fontWeight={700}>
                            {monthlyData.reduce((sum, m) => sum + m.tasks, 0)}
                        </Typography>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default MonthlyTrendsChart;
