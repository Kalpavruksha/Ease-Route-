import React, { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Map as MapIcon,
  Event as EventIcon,
  Notifications as AlertsIcon,
  Timeline as PredictionsIcon,
  CheckCircle as ConnectedIcon,
  Cancel as DisconnectedIcon,
  Person as PersonIcon
} from '@mui/icons-material';

const Header = ({ socketConnected }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
    { label: 'Map View', path: '/map', icon: <MapIcon /> },
    { label: 'Events', path: '/events', icon: <EventIcon /> },
    { label: 'Alerts', path: '/alerts', icon: <AlertsIcon /> },
    { label: 'Predictions', path: '/predictions', icon: <PredictionsIcon /> }
  ];

  const toggleDrawer = (open) => (event) => {
    if (
      event.type === 'keydown' &&
      (event.key === 'Tab' || event.key === 'Shift')
    ) {
      return;
    }

    setDrawerOpen(open);
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={toggleDrawer(true)}
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, fontWeight: 'bold' }}
        >
          Traffic Prediction
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Chip
            size="small"
            icon={socketConnected ? <ConnectedIcon /> : <DisconnectedIcon />}
            label={socketConnected ? 'Connected' : 'Disconnected'}
            color={socketConnected ? 'success' : 'error'}
            sx={{ mr: 2 }}
          />
          
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                color="inherit"
                sx={{ 
                  mx: 1,
                  fontWeight: location.pathname === item.path ? 'bold' : 'normal',
                  borderBottom: location.pathname === item.path ? '2px solid white' : 'none'
                }}
              >
                {item.label}
              </Button>
            ))}
            
            <Button
              component={RouterLink}
              to="/login"
              color="inherit"
              startIcon={<PersonIcon />}
              sx={{ 
                ml: 2,
                fontWeight: location.pathname === '/login' ? 'bold' : 'normal',
                borderBottom: location.pathname === '/login' ? '2px solid white' : 'none'
              }}
            >
              Login
            </Button>
          </Box>
        </Box>
        
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={toggleDrawer(false)}
        >
          <Box
            sx={{ width: 250 }}
            role="presentation"
            onClick={toggleDrawer(false)}
            onKeyDown={toggleDrawer(false)}
          >
            <List>
              {navItems.map((item) => (
                <ListItem
                  button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  selected={location.pathname === item.path}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItem>
              ))}
              
              <ListItem
                button
                component={RouterLink}
                to="/login"
                selected={location.pathname === '/login'}
              >
                <ListItemIcon><PersonIcon /></ListItemIcon>
                <ListItemText primary="Login" />
              </ListItem>
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
};

export default Header; 