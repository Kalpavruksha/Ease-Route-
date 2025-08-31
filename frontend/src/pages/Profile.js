import React, { useState } from 'react';
import { Box, Typography, Paper, Avatar, Grid, TextField, Button, Divider, Alert, List, ListItem, ListItemIcon, ListItemText, Tab, Tabs } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import HistoryIcon from '@mui/icons-material/History';
import FlagIcon from '@mui/icons-material/Flag';

const Profile = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '(555) 123-4567',
    address: '123 Main St, Anytown, CA 12345',
    bio: 'Regular commuter on Highway 101. Interested in helping keep our roads safe!'
  });

  // Mock activity history
  const activityHistory = [
    { id: 1, type: 'alert', description: 'Reported road closure on Main St', date: '2023-11-15 14:30' },
    { id: 2, type: 'alert', description: 'Reported accident on Highway 101', date: '2023-11-10 08:45' },
    { id: 3, type: 'comment', description: 'Commented on accident report #1234', date: '2023-11-05 16:15' },
    { id: 4, type: 'verification', description: 'Verified traffic condition on Broadway', date: '2023-10-28 12:00' },
    { id: 5, type: 'alert', description: 'Reported construction on Oak Ave', date: '2023-10-20 09:30' }
  ];

  // Form state for editing profile
  const [formData, setFormData] = useState({...profileData});

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleEditToggle = () => {
    if (editing) {
      // If we were editing and clicking save
      setProfileData({...formData});
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
      }, 3000);
    }
    setEditing(!editing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Content for the profile info tab
  const renderProfileContent = () => (
    <Box sx={{ mt: 3 }}>
      {saved && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Profile updated successfully!
        </Alert>
      )}
      
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Profile Information</Typography>
          <Button 
            variant="contained" 
            color={editing ? "success" : "primary"}
            startIcon={editing ? <SaveIcon /> : <EditIcon />}
            onClick={handleEditToggle}
          >
            {editing ? "Save Changes" : "Edit Profile"}
          </Button>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar 
              sx={{ width: 150, height: 150, mb: 2 }} 
              alt={profileData.name}
              src="/avatar-placeholder.jpg"
            >
              {profileData.name.charAt(0)}
            </Avatar>
            
            {editing && (
              <Button variant="outlined" size="small">
                Change Photo
              </Button>
            )}
          </Grid>
          
          <Grid item xs={12} md={8}>
            {editing ? (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bio"
                    name="bio"
                    multiline
                    rows={4}
                    value={formData.bio}
                    onChange={handleInputChange}
                  />
                </Grid>
              </Grid>
            ) : (
              <List>
                <ListItem>
                  <ListItemIcon>
                    <AccountCircleIcon />
                  </ListItemIcon>
                  <ListItemText primary="Name" secondary={profileData.name} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon />
                  </ListItemIcon>
                  <ListItemText primary="Email" secondary={profileData.email} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon />
                  </ListItemIcon>
                  <ListItemText primary="Phone" secondary={profileData.phone} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LocationOnIcon />
                  </ListItemIcon>
                  <ListItemText primary="Address" secondary={profileData.address} />
                </ListItem>
                <Divider sx={{ my: 2 }} />
                <ListItem>
                  <ListItemText 
                    primary="About Me" 
                    secondary={profileData.bio} 
                    secondaryTypographyProps={{ style: { whiteSpace: 'pre-wrap' } }}
                  />
                </ListItem>
              </List>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );

  // Content for the activity history tab
  const renderActivityContent = () => (
    <Box sx={{ mt: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          <HistoryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Activity History
        </Typography>
        
        {activityHistory.length > 0 ? (
          <List>
            {activityHistory.map((activity) => (
              <ListItem key={activity.id} divider>
                <ListItemIcon>
                  {activity.type === 'alert' ? <FlagIcon color="error" /> : 
                   activity.type === 'comment' ? <EmailIcon color="primary" /> : 
                   <HistoryIcon color="action" />}
                </ListItemIcon>
                <ListItemText 
                  primary={activity.description}
                  secondary={activity.date}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
            No activity history found.
          </Typography>
        )}
      </Paper>
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <AccountCircleIcon sx={{ mr: 1 }} />
        My Profile
      </Typography>
      
      <Tabs 
        value={activeTab} 
        onChange={handleTabChange}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
      >
        <Tab label="Profile" />
        <Tab label="Activity History" />
      </Tabs>
      
      {activeTab === 0 && renderProfileContent()}
      {activeTab === 1 && renderActivityContent()}
    </Box>
  );
};

export default Profile; 