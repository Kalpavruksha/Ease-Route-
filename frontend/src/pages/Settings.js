import React, { useState } from 'react';
import { Box, Typography, Paper, Grid, Switch, FormControlLabel, TextField, Button, Divider, Alert, Select, MenuItem, InputLabel, FormControl } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import SaveIcon from '@mui/icons-material/Save';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MapIcon from '@mui/icons-material/Map';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: {
      enabled: true,
      alertTypes: ['accident', 'closure'],
      radius: 5
    },
    map: {
      defaultView: 'street',
      showTraffic: true,
      darkMode: false
    },
    profile: {
      name: 'User',
      email: 'user@example.com'
    }
  });

  const [saved, setSaved] = useState(false);

  const handleNotificationChange = (e) => {
    const { name, value, checked } = e.target;
    
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [name]: name === 'enabled' ? checked : value
      }
    }));
    
    setSaved(false);
  };

  const handleMapChange = (e) => {
    const { name, value, checked } = e.target;
    const newValue = name === 'showTraffic' || name === 'darkMode' ? checked : value;
    
    setSettings(prev => ({
      ...prev,
      map: {
        ...prev.map,
        [name]: newValue
      }
    }));
    
    setSaved(false);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    
    setSettings(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [name]: value
      }
    }));
    
    setSaved(false);
  };

  const handleAlertTypesChange = (e) => {
    const { value } = e.target;
    
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        alertTypes: value
      }
    }));
    
    setSaved(false);
  };

  const saveSettings = () => {
    // In a real app, this would save to backend
    console.log('Saving settings:', settings);
    setSaved(true);
    
    // After 3 seconds, hide the success message
    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <SettingsIcon sx={{ mr: 1 }} />
        Settings
      </Typography>
      
      {saved && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Settings saved successfully!
        </Alert>
      )}
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <NotificationsIcon sx={{ mr: 1 }} color="primary" />
              Notification Settings
            </Typography>
            
            <FormControlLabel
              control={
                <Switch 
                  checked={settings.notifications.enabled} 
                  onChange={handleNotificationChange} 
                  name="enabled"
                />
              }
              label="Enable Notifications"
              sx={{ mb: 2, display: 'block' }}
            />
            
            <FormControl fullWidth sx={{ mb: 2 }} disabled={!settings.notifications.enabled}>
              <InputLabel id="alert-types-label">Alert Types</InputLabel>
              <Select
                labelId="alert-types-label"
                multiple
                value={settings.notifications.alertTypes}
                onChange={handleAlertTypesChange}
                renderValue={(selected) => selected.join(', ')}
              >
                <MenuItem value="accident">Accidents</MenuItem>
                <MenuItem value="construction">Construction</MenuItem>
                <MenuItem value="congestion">Heavy Traffic</MenuItem>
                <MenuItem value="hazard">Road Hazards</MenuItem>
                <MenuItem value="closure">Road Closures</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Notification Radius (km)"
              type="number"
              name="radius"
              value={settings.notifications.radius}
              onChange={handleNotificationChange}
              disabled={!settings.notifications.enabled}
              inputProps={{ min: 1, max: 50 }}
              sx={{ mb: 2 }}
            />
          </Paper>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <AccountCircleIcon sx={{ mr: 1 }} color="primary" />
              Profile Settings
            </Typography>
            
            <TextField
              fullWidth
              label="Name"
              name="name"
              value={settings.profile.name}
              onChange={handleProfileChange}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={settings.profile.email}
              onChange={handleProfileChange}
            />
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <MapIcon sx={{ mr: 1 }} color="primary" />
              Map Settings
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Default Map View</InputLabel>
              <Select
                name="defaultView"
                value={settings.map.defaultView}
                onChange={handleMapChange}
                label="Default Map View"
              >
                <MenuItem value="street">Street View</MenuItem>
                <MenuItem value="satellite">Satellite View</MenuItem>
                <MenuItem value="terrain">Terrain View</MenuItem>
              </Select>
            </FormControl>
            
            <FormControlLabel
              control={
                <Switch 
                  checked={settings.map.showTraffic} 
                  onChange={handleMapChange} 
                  name="showTraffic"
                />
              }
              label="Show Traffic Layer by Default"
              sx={{ mb: 2, display: 'block' }}
            />
            
            <FormControlLabel
              control={
                <Switch 
                  checked={settings.map.darkMode} 
                  onChange={handleMapChange} 
                  name="darkMode"
                />
              }
              label="Use Dark Mode Map"
              sx={{ mb: 2, display: 'block' }}
            />
          </Paper>
        </Grid>
      </Grid>
      
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<SaveIcon />}
          onClick={saveSettings}
          size="large"
        >
          Save Settings
        </Button>
      </Box>
    </Box>
  );
};

export default Settings; 