import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import 'dayjs/locale/ko';

import { RoutineProvider } from './contexts/RoutineContext';
import Dashboard from './pages/Dashboard';
import Routines from './pages/Routines';
import Calendar from './pages/Calendar';
import Goals from './pages/Goals';
import Layout from './components/Layout';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
        <RoutineProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <Layout>
                    <Dashboard />
                  </Layout>
                }
              />
              <Route
                path="/routines"
                element={
                  <Layout>
                    <Routines />
                  </Layout>
                }
              />
              <Route
                path="/goals"
                element={
                  <Layout>
                    <Goals />
                  </Layout>
                }
              />
              <Route
                path="/calendar"
                element={
                  <Layout>
                    <Calendar />
                  </Layout>
                }
              />
            </Routes>
          </Router>
        </RoutineProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;