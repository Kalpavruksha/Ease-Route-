import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent, CardHeader, Chip, Alert, CircularProgress, Divider } from '@mui/material';
import { EventNoteOutlined, LocationOn, AccessTime, Warning } from '@mui/icons-material';
import { useLocation } from '../contexts/LocationContext';

const Events = ({ socket }) => {
  const { location } = useLocation();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // In a real app, fetch events from API based on location
    setTimeout(() => {
      const locationText = location ? 
        `near ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 
        'Downtown';

      setEvents([
        {
          id: 1,
          name: 'Downtown Music Festival',
          description: 'Annual music festival featuring local and international artists',
          location: `City Center Park ${locationText}`,
          address: `123 Main St, ${locationText}`,
          date: '2023-11-25',
          time: '18:00',
          category: 'MUSIC',
          expected_attendance: 5000,
          traffic_impact: 8
        },
        {
          id: 2,
          name: 'Tech Conference 2023',
          description: 'Annual conference for software developers and tech enthusiasts',
          location: `Convention Center ${locationText}`,
          address: `456 Tech Blvd, ${locationText}`,
          date: '2023-12-05',
          time: '09:00',
          category: 'CONFERENCE',
          expected_attendance: 3000,
          traffic_impact: 6
        },
        {
          id: 3,
          name: 'State Championship Football Game',
          description: 'High school football state championship final match',
          location: `City Stadium ${locationText}`,
          address: `789 Stadium Way, ${locationText}`,
          date: '2023-12-10',
          time: '19:30',
          category: 'SPORTS',
          expected_attendance: 25000,
          traffic_impact: 9
        },
        {
          id: 4,
          name: 'Winter Market',
          description: 'Annual holiday market with local vendors and food',
          location: `Town Square ${locationText}`,
          address: `321 Market St, ${locationText}`,
          date: '2023-12-15',
          time: '10:00',
          category: 'MARKET',
          expected_attendance: 2000,
          traffic_impact: 5
        }
      ]);
      setLoading(false);
    }, 1500);
  }, [location]);

  // Listen for real-time event updates
  useEffect(() => {
    if (!socket) return;
    
    socket.on('new-event', (eventData) => {
      console.log('New event received:', eventData);
      setEvents(prev => [eventData, ...prev]);
    });
    
    socket.on('event-update', (updatedEvent) => {
      console.log('Event update received:', updatedEvent);
      setEvents(prev => 
        prev.map(event => event.id === updatedEvent.id ? updatedEvent : event)
      );
    });
    
    return () => {
      socket.off('new-event');
      socket.off('event-update');
    };
  }, [socket]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <EventNoteOutlined sx={{ mr: 1 }} />
        Upcoming Events
        {location && (
          <Chip 
            size="small" 
            icon={<LocationOn />} 
            label={`${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
            color="primary"
            sx={{ ml: 2 }}
          />
        )}
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        Events with high traffic impact are automatically factored into traffic predictions and route planning.
      </Alert>
      
      <Grid container spacing={3}>
        {events.map((event) => (
          <Grid item xs={12} md={6} key={event.id}>
            <Card>
              <CardHeader 
                title={event.name}
                action={
                  <Chip 
                    label={`Impact: ${event.traffic_impact}/10`}
                    color={
                      event.traffic_impact >= 8 ? 'error' :
                      event.traffic_impact >= 5 ? 'warning' :
                      'success'
                    }
                  />
                }
              />
              <CardContent>
                <Typography variant="body1" gutterBottom>
                  {event.description}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                  <LocationOn fontSize="small" color="action" sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {event.location} - {event.address}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <AccessTime fontSize="small" color="action" sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {event.date} at {event.time}
                  </Typography>
                </Box>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Chip 
                    label={event.category} 
                    size="small" 
                    color="primary"
                  />
                  <Typography variant="body2" color="textSecondary">
                    Expected Attendance: {event.expected_attendance.toLocaleString()}
                  </Typography>
                </Box>
                
                {event.traffic_impact >= 7 && (
                  <Alert 
                    severity="warning" 
                    icon={<Warning fontSize="inherit" />}
                    sx={{ mt: 2 }}
                  >
                    High traffic impact expected. Plan your route accordingly.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Events; 