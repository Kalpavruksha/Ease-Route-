import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import { io } from 'socket.io-client';

// Components
import Header from './components/Header';
import Footer from './components/Footer';

// Contexts
import { LocationProvider } from './contexts/LocationContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MapView from './pages/MapView';
import Events from './pages/Events';
import Alerts from './pages/Alerts';
import Predictions from './pages/Predictions';
import NotFound from './pages/NotFound';

// Set up socket connection
const socket = io('http://localhost:5000', {
  transports: ['websocket'],
  autoConnect: true
});

function App() {
  const [alerts, setAlerts] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    // Socket connection events
    socket.on('connect', () => {
      console.log('Socket connected');
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setSocketConnected(false);
    });

    // Listen for alert updates
    socket.on('alerts', (data) => {
      setAlerts(data);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('alerts');
    };
  }, []);

  return (
    <LocationProvider>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header socketConnected={socketConnected} />

        <Container maxWidth="xl" sx={{ flex: 1, my: 4 }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Dashboard socket={socket} />} />
            <Route path="/dashboard" element={<Dashboard socket={socket} />} />
            <Route path="/map" element={<MapView alerts={alerts} socket={socket} />} />
            <Route path="/events" element={<Events socket={socket} />} />
            <Route path="/alerts" element={<Alerts alerts={alerts} socket={socket} />} />
            <Route path="/predictions" element={<Predictions socket={socket} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Container>

        <Footer />
      </Box>
    </LocationProvider>
  );
}

export default App; 