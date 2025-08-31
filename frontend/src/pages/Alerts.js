import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, TextField, Button, Alert, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import { Report as ReportIcon, Warning as WarningIcon, LocationOn as LocationIcon } from '@mui/icons-material';
import { useLocation } from '../contexts/LocationContext';

const Alerts = ({ alerts = [], socket }) => {
  const { location } = useLocation();
  const [newAlert, setNewAlert] = useState({
    description: '',
    address: '',
    type: 'accident',
    severity: 'medium'
  });
  const [mockAlerts, setMockAlerts] = useState([]);
  
  // Create mock alerts with real-time location on component mount
  useEffect(() => {
    const locationText = location ? 
      `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 
      'Unknown Area';
      
    setMockAlerts([
      {
        id: 'mock1',
        description: 'Multi-vehicle accident, right lane blocked',
        address: `Highway near ${locationText}`,
        type: 'accident',
        severity: 'high',
        time: new Date().getTime(),
        location: location ? location.coordinates : [40.7128, -74.0060]
      },
      {
        id: 'mock2',
        description: 'Road work causing delays',
        address: `Main Street, ${locationText}`,
        type: 'construction',
        severity: 'medium',
        time: new Date().getTime() - 1000 * 60 * 30, // 30 min ago
        location: location ? location.coordinates : [40.7128, -74.0060]
      },
      {
        id: 'mock3',
        description: 'Heavy traffic due to rush hour',
        address: `Downtown ${locationText}`,
        type: 'congestion',
        severity: 'medium',
        time: new Date().getTime() - 1000 * 60 * 60, // 1 hour ago
        location: location ? location.coordinates : [40.7128, -74.0060]
      }
    ]);
  }, [location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewAlert(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!location) {
      alert('Please allow location access to submit an alert');
      return;
    }
    
    const alertWithLocation = {
      ...newAlert,
      time: new Date().getTime(),
      location: location.coordinates,
      address: newAlert.address || `Near ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
    };
    
    alert('In a real app, this would submit a new alert to the server via socket.io');
    // If we had a working socket:
    // socket.emit('new-alert', alertWithLocation);
    
    // For demo purposes, add to our mock alerts
    setMockAlerts(prev => [{
      id: `mock${Date.now()}`,
      ...alertWithLocation
    }, ...prev]);
    
    setNewAlert({
      description: '',
      address: '',
      type: 'accident',
      severity: 'medium'
    });
  };

  // Combine API alerts with mock alerts
  const allAlerts = [...(alerts.length > 0 ? alerts : []), ...mockAlerts];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        Traffic Alerts
        {location && (
          <Chip 
            size="small" 
            icon={<LocationIcon />} 
            label={`${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
            color="primary"
            sx={{ ml: 2 }}
          />
        )}
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <WarningIcon sx={{ mr: 1 }} color="warning" />
              Current Alerts
            </Typography>
            
            {allAlerts && allAlerts.length > 0 ? (
              allAlerts.map((alert, index) => (
                <Card key={alert.id || index} sx={{ mb: 2, borderLeft: '4px solid', borderColor: 
                  alert.severity === 'high' ? 'error.main' : 
                  alert.severity === 'medium' ? 'warning.main' : 'info.main' 
                }}>
                  <CardContent>
                    <Typography variant="subtitle1" component="div" fontWeight="bold">
                      {alert.description || 'Traffic alert'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Location: {alert.address || 'Unknown location'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Type: {alert.type || 'General'} | Severity: {alert.severity || 'Medium'} | 
                      Reported: {alert.time ? new Date(alert.time).toLocaleString() : 'Recently'}
                    </Typography>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Alert severity="info">No active alerts at this time.</Alert>
            )}
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <ReportIcon sx={{ mr: 1 }} color="error" />
              Report New Alert
            </Typography>
            
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Alert Description"
                name="description"
                value={newAlert.description}
                onChange={handleChange}
                margin="normal"
                required
              />
              
              <TextField
                fullWidth
                label="Address/Location (optional)"
                name="address"
                value={newAlert.address}
                onChange={handleChange}
                margin="normal"
                helperText={location ? "If empty, your current location will be used" : "Please allow location access"}
              />
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Alert Type</InputLabel>
                    <Select
                      name="type"
                      value={newAlert.type}
                      onChange={handleChange}
                      label="Alert Type"
                    >
                      <MenuItem value="accident">Accident</MenuItem>
                      <MenuItem value="construction">Construction</MenuItem>
                      <MenuItem value="congestion">Heavy Traffic</MenuItem>
                      <MenuItem value="hazard">Road Hazard</MenuItem>
                      <MenuItem value="closure">Road Closure</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Severity</InputLabel>
                    <Select
                      name="severity"
                      value={newAlert.severity}
                      onChange={handleChange}
                      label="Severity"
                    >
                      <MenuItem value="low">Low</MenuItem>
                      <MenuItem value="medium">Medium</MenuItem>
                      <MenuItem value="high">High</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              
              <Button 
                type="submit" 
                variant="contained" 
                color="error" 
                fullWidth 
                sx={{ mt: 3 }}
                disabled={!location}
              >
                Submit Alert
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Alerts; 