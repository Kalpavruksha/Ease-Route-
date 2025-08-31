import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, CircularProgress, Alert, Divider, Chip } from '@mui/material';
import { Timeline as TimelineIcon, TrendingUp, ErrorOutline, EventNote, AccessTime, LocationOn } from '@mui/icons-material';
import { useLocation } from '../contexts/LocationContext';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const Predictions = ({ socket }) => {
  const { location } = useLocation();
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [error, setError] = useState(null);

  // Sample data for the traffic prediction chart
  const hourlyPredictionData = [
    { time: '06:00', current: 3, predicted: 3 },
    { time: '07:00', current: 5, predicted: 6 },
    { time: '08:00', current: 7, predicted: 8 },
    { time: '09:00', current: 6, predicted: 7 },
    { time: '10:00', current: 4, predicted: 5 },
    { time: '11:00', current: 5, predicted: 4 },
    { time: '12:00', current: 6, predicted: 6 },
    { time: '13:00', current: 7, predicted: 7 },
    { time: '14:00', current: 5, predicted: 6 },
    { time: '15:00', current: 6, predicted: 8 },
    { time: '16:00', current: 7, predicted: 9 },
    { time: '17:00', current: 8, predicted: 10 },
    { time: '18:00', current: 9, predicted: 8 },
    { time: '19:00', current: 7, predicted: 6 },
    { time: '20:00', current: 5, predicted: 4 },
    { time: '21:00', current: 3, predicted: 3 },
    { time: '22:00', current: 2, predicted: 2 },
  ];

  // Sample data for weekly predictions
  const weeklyPredictionData = [
    { day: 'Mon', average: 6, peak: 9 },
    { day: 'Tue', average: 5, peak: 8 },
    { day: 'Wed', average: 6, peak: 9 },
    { day: 'Thu', average: 7, peak: 9 },
    { day: 'Fri', average: 8, peak: 10 },
    { day: 'Sat', average: 5, peak: 7 },
    { day: 'Sun', average: 4, peak: 6 },
  ];

  useEffect(() => {
    // Simulate loading predictions from an API
    setTimeout(() => {
      let locationText = 'Unknown Area';
      
      if (location) {
        // In a real app, we would use reverse geocoding or location lookup
        // For demo, we'll just use the coordinates
        locationText = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
      }
      
      setPredictions([
        // Add accident zone predictions at the top of the list
        {
          id: 'az1',
          location: `Accident Zone Near ${locationText}`,
          description: 'High-risk accident area identified based on historical data',
          severity: 'high',
          time_period: 'All day',
          date: 'Today - Ongoing',
          related_event: null,
          traffic_increase: 70,
          recommendation: 'Avoid this area if possible, especially during peak hours. If you must travel through this zone, reduce speed and increase following distance.',
          is_accident_zone: true
        },
        {
          id: 'az2',
          location: `School Zone ${locationText}`,
          description: 'School zone with higher accident risk during drop-off and pick-up times',
          severity: 'high',
          time_period: '7:30 AM - 9:00 AM, 2:30 PM - 4:00 PM',
          date: 'School days',
          related_event: 'School Hours',
          traffic_increase: 65,
          recommendation: 'Drive with extreme caution, obey speed limits, and watch for pedestrians. Consider alternative routes during school hours.',
          is_accident_zone: true
        },
        // Keep existing predictions
        {
          id: 1,
          location: `Downtown ${locationText}`,
          description: 'Heavy traffic expected due to Music Festival',
          severity: 'high',
          time_period: '5:00 PM - 9:00 PM',
          date: 'Today',
          related_event: 'Downtown Music Festival',
          traffic_increase: 65,
          recommendation: 'Consider alternative routes or postpone travel through downtown area.'
        },
        {
          id: 2,
          location: `Highway near ${locationText}`,
          description: 'Moderate congestion due to rush hour',
          severity: 'medium',
          time_period: '4:30 PM - 6:30 PM',
          date: 'Today',
          related_event: null,
          traffic_increase: 40,
          recommendation: 'Add 15-20 minutes to your usual travel time.'
        },
        {
          id: 3,
          location: `West of ${locationText}`,
          description: 'Lane closures causing reduced traffic flow',
          severity: 'medium',
          time_period: 'All day',
          date: 'Today - Nov 30',
          related_event: 'Road Maintenance',
          traffic_increase: 35,
          recommendation: 'Use East Side routes if possible until construction completes.'
        },
        {
          id: 4,
          location: `Stadium near ${locationText}`,
          description: 'Significant congestion expected',
          severity: 'high',
          time_period: '6:00 PM - 10:30 PM',
          date: 'Tomorrow',
          related_event: 'Championship Football Game',
          traffic_increase: 75,
          recommendation: 'Use public transportation or consider remote parking + shuttle service.'
        }
      ]);
      setLoading(false);
    }, 1500);
  }, [location]);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket) return;
    
    socket.on('prediction-update', (data) => {
      console.log('New prediction data received:', data);
      // Update prediction data
      setPredictions(prev => {
        const existing = prev.findIndex(p => p.id === data.id);
        if (existing >= 0) {
          return prev.map(p => p.id === data.id ? { ...p, ...data } : p);
        } else {
          return [data, ...prev];
        }
      });
    });
    
    return () => {
      socket.off('prediction-update');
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
        <TimelineIcon sx={{ mr: 1 }} />
        Traffic Predictions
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
        Predictions are based on historical traffic patterns, weather conditions, scheduled events, and real-time traffic data.
      </Alert>

      {/* Traffic Prediction Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Today's Traffic Prediction
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Current vs. Predicted Congestion Levels (0-10 scale)
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hourlyPredictionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="current" name="Current Traffic" stroke="#8884d8" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="predicted" name="Predicted Traffic" stroke="#ff7300" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Weekly Prediction Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Weekly Traffic Forecast
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Average and Peak Congestion by Day (0-10 scale)
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyPredictionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="average" name="Average Traffic" fill="#8884d8" stroke="#8884d8" />
              <Area type="monotone" dataKey="peak" name="Peak Traffic" fill="#ff7300" stroke="#ff7300" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Traffic Prediction List */}
      <Typography variant="h6" gutterBottom>
        Specific Traffic Predictions
      </Typography>
      <Grid container spacing={3}>
        {predictions.map((prediction) => (
          <Grid item xs={12} md={6} key={prediction.id}>
            <Card sx={{ 
              borderTop: prediction.is_accident_zone ? '4px solid #f44336' : 'none',
              boxShadow: prediction.is_accident_zone ? '0 4px 8px rgba(244, 67, 54, 0.2)' : ''
            }}>
              <CardContent>
                {prediction.is_accident_zone && (
                  <Chip 
                    label="ACCIDENT ZONE" 
                    color="error"
                    sx={{ mb: 2, fontWeight: 'bold' }}
                  />
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" component="div">
                    {prediction.location}
                  </Typography>
                  <Chip 
                    label={prediction.severity.toUpperCase()} 
                    color={
                      prediction.severity === 'high' ? 'error' : 
                      prediction.severity === 'medium' ? 'warning' : 
                      'success'
                    } 
                    size="small"
                  />
                </Box>
                
                <Typography variant="body1" gutterBottom>
                  {prediction.description}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                  <AccessTime fontSize="small" color="action" sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {prediction.time_period} • {prediction.date}
                  </Typography>
                </Box>
                
                {prediction.related_event && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <EventNote fontSize="small" color="action" sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      Related to: {prediction.related_event}
                    </Typography>
                  </Box>
                )}
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TrendingUp color={prediction.traffic_increase > 50 ? "error" : "warning"} sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    <strong>{prediction.traffic_increase}% increase</strong> in traffic expected
                  </Typography>
                </Box>
                
                <Alert 
                  severity={
                    prediction.severity === 'high' ? 'error' : 
                    prediction.severity === 'medium' ? 'warning' : 
                    'info'
                  }
                  icon={<ErrorOutline fontSize="inherit" />}
                >
                  {prediction.recommendation}
                </Alert>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Predictions; 