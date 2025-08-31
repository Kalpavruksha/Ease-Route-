import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Grid,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Button,
  Box,
  CircularProgress,
  Alert,
  Link,
  Chip,
  Paper,
  CardActionArea,
  CardMedia,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton
} from '@mui/material';
import {
  TrafficOutlined,
  EventNoteOutlined,
  NotificationsActiveOutlined,
  WbSunnyOutlined,
  ErrorOutlineOutlined,
  Timeline as TimelineIcon,
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  LocationOn as LocationOnIcon,
  AccessTime as AccessTimeIcon,
  CalendarToday as CalendarTodayIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from 'axios';
import { styled } from '@mui/material/styles';
import { useLocation } from '../contexts/LocationContext';

// Demo chart data
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Sample traffic alerts
const trafficAlerts = [
  { 
    id: 1, 
    type: 'Accident', 
    location: 'Highway 101, near Exit 423', 
    time: '08:30 AM', 
    date: 'Today',
    description: 'Multiple vehicle collision causing heavy delays. Emergency services on scene.',
    severity: 'high'
  },
  { 
    id: 2, 
    type: 'Construction', 
    location: 'Main Street, Downtown', 
    time: '10:15 AM', 
    date: 'Today',
    description: 'Road work causing lane closures. Expect delays of 10-15 minutes.',
    severity: 'medium'
  },
  { 
    id: 3, 
    type: 'Congestion', 
    location: 'I-5 Southbound', 
    time: '5:30 PM', 
    date: 'Yesterday',
    description: 'Heavy traffic due to rush hour. Average speed 20mph.',
    severity: 'low'
  },
  { 
    id: 4, 
    type: 'Road Closure', 
    location: 'Oak Avenue', 
    time: '12:00 PM', 
    date: 'Yesterday',
    description: 'Full road closure due to water main break. Detour in effect.',
    severity: 'high'
  }
];

// Sample traffic stats
const trafficStats = [
  { id: 1, title: 'Active Incidents', value: 12, trend: 'up', percent: 8 },
  { id: 2, title: 'Avg. Commute Time', value: '28 min', trend: 'down', percent: 5 },
  { id: 3, title: 'Reports Today', value: 47, trend: 'up', percent: 12 },
  { id: 4, title: 'Route Alerts', value: 3, trend: 'neutral', percent: 0 },
];

// Styled components
const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.15s ease-in-out',
  '&:hover': {
    transform: 'scale3d(1.02, 1.02, 1)',
  },
}));

const StatCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  textAlign: 'center',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
}));

const AlertChip = styled(Chip)(({ theme, severity }) => ({
  backgroundColor: 
    severity === 'high' ? theme.palette.error.main : 
    severity === 'medium' ? theme.palette.warning.main : 
    theme.palette.info.main,
  color: theme.palette.common.white,
  fontWeight: 'bold'
}));

const Dashboard = ({ socket }) => {
  const { location } = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statistics, setStatistics] = useState({
    trafficDataCount: 0,
    eventsCount: 0,
    activeAlertsCount: 0,
    highRiskLocations: 0
  });
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(new Date().toLocaleTimeString());

  // Mock traffic data for chart
  const trafficData = [
    { time: '06:00', congestion: 3 },
    { time: '08:00', congestion: 8 },
    { time: '10:00', congestion: 5 },
    { time: '12:00', congestion: 6 },
    { time: '14:00', congestion: 4 },
    { time: '16:00', congestion: 7 },
    { time: '18:00', congestion: 9 },
    { time: '20:00', congestion: 6 },
    { time: '22:00', congestion: 3 }
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // In a real application, you would fetch this data from your API
        // For demo purposes, we'll use mock data
        
        // Simulate API calls with location data if available
        setTimeout(() => {
          // Use location data if available
          const locationInfo = location ? 
            { 
              latitude: location.latitude,
              longitude: location.longitude,
              formattedLocation: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
            } : 
            { latitude: 40.7128, longitude: -74.0060, formattedLocation: 'New York, NY' };
            
          setStatistics({
            trafficDataCount: 1254,
            eventsCount: 18,
            activeAlertsCount: 7,
            highRiskLocations: 3
          });

          setRecentAlerts([
            {
              _id: '1',
              type: 'ACCIDENT',
              description: 'Major collision on Main Street',
              severity: 8,
              timestamp: new Date(),
              city: locationInfo.formattedLocation
            },
            {
              _id: '2',
              type: 'CONSTRUCTION',
              description: 'Road work on 5th Avenue',
              severity: 5,
              timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
              city: locationInfo.formattedLocation
            },
            {
              _id: '3',
              type: 'ROADBLOCK',
              description: 'Fallen tree blocking northbound lanes',
              severity: 7,
              timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
              city: locationInfo.formattedLocation
            }
          ]);

          setUpcomingEvents([
            {
              _id: '1',
              name: 'Downtown Music Festival',
              category: 'FESTIVAL',
              startTime: new Date(Date.now() + 1000 * 60 * 60 * 3), // 3 hours from now
              city: locationInfo.formattedLocation,
              trafficImpact: 8
            },
            {
              _id: '2',
              name: 'Football Championship',
              category: 'SPORTS',
              startTime: new Date(Date.now() + 1000 * 60 * 60 * 24), // 1 day from now
              city: locationInfo.formattedLocation,
              trafficImpact: 9
            }
          ]);

          setWeatherData({
            condition: 'Cloudy',
            temperature: 18,
            precipitation: 20,
            trafficImpact: 3,
            location: locationInfo.formattedLocation
          });

          setLoading(false);
        }, 1500);
        
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [location?.latitude, location?.longitude]);

  const handleRefresh = () => {
    // In a real app, this would fetch new data based on current location
    setLastRefreshed(new Date().toLocaleTimeString());
  };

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
    <Box className="dashboard-container">
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Traffic Prediction Dashboard
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center' }}>
          <TrafficOutlined sx={{ mr: 1 }} />
          Traffic Dashboard
          {location && (
            <Chip 
              size="small" 
              icon={<LocationOnIcon />} 
              label={`${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
              color="primary"
              sx={{ ml: 2 }}
            />
          )}
        </Typography>
        <Box>
          <Typography variant="caption" sx={{ mr: 1 }}>
            Last updated: {lastRefreshed}
          </Typography>
          <IconButton size="small" onClick={handleRefresh}>
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <TrafficOutlined color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h5" component="div">
                {statistics.trafficDataCount}
              </Typography>
              <Typography color="text.secondary">
                Traffic Data Points
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <EventNoteOutlined color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h5" component="div">
                {statistics.eventsCount}
              </Typography>
              <Typography color="text.secondary">
                Upcoming Events
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <NotificationsActiveOutlined color="error" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h5" component="div">
                {statistics.activeAlertsCount}
              </Typography>
              <Typography color="text.secondary">
                Active Alerts
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <ErrorOutlineOutlined color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h5" component="div">
                {statistics.highRiskLocations}
              </Typography>
              <Typography color="text.secondary">
                High Risk Locations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Traffic Congestion Chart */}
      <Card sx={{ mb: 4 }}>
        <CardHeader title="Today's Traffic Congestion" />
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={trafficData}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="congestion"
                name="Congestion Level"
                stroke="#2196f3"
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Alerts and Upcoming Events */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardHeader 
              title="Recent Alerts" 
              action={
                <Button component={RouterLink} to="/alerts" size="small">
                  View All
                </Button>
              } 
            />
            <CardContent>
              {recentAlerts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent alerts.
                </Typography>
              ) : (
                <Box>
                  {recentAlerts.map((alert) => (
                    <Box key={alert._id} sx={{ mb: 2, p: 1, borderLeft: '4px solid red', bgcolor: 'background.paper' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="subtitle1">{alert.description}</Typography>
                        <Chip 
                          size="small" 
                          label={alert.type} 
                          color={
                            alert.type === 'ACCIDENT' ? 'error' : 
                            alert.type === 'ROADBLOCK' ? 'warning' : 
                            'primary'
                          } 
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(alert.timestamp).toLocaleTimeString()} in {alert.city} • 
                        Severity: {alert.severity}/10
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardHeader 
              title="Upcoming Events" 
              action={
                <Button component={RouterLink} to="/events" size="small">
                  View All
                </Button>
              } 
            />
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No upcoming events.
                </Typography>
              ) : (
                <Box>
                  {upcomingEvents.map((event) => (
                    <Box key={event._id} sx={{ mb: 2, p: 1, borderLeft: '4px solid blue', bgcolor: 'background.paper' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="subtitle1">{event.name}</Typography>
                        <Chip size="small" label={event.category} color="primary" />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(event.startTime).toLocaleString()} in {event.city} • 
                        Traffic Impact: {event.trafficImpact}/10
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Weather Impact */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Current Weather Impact" />
            <CardContent sx={{ textAlign: 'center' }}>
              {weatherData ? (
                <Box>
                  <WbSunnyOutlined sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    {weatherData.condition}
                  </Typography>
                  <Typography variant="h4">
                    {weatherData.temperature}°C
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Precipitation: {weatherData.precipitation}%
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body1">
                      Traffic Impact: 
                      <Chip 
                        size="small" 
                        label={`${weatherData.trafficImpact}/10`} 
                        color={
                          weatherData.trafficImpact > 7 ? 'error' : 
                          weatherData.trafficImpact > 4 ? 'warning' : 
                          'success'
                        }
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Weather data unavailable.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Traffic Prediction Insights" />
            <CardContent>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  High Accident Risk Areas:
                </Typography>
                <Box sx={{ pl: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    • Downtown area near the convention center due to ongoing construction and rainy weather
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    • Highway 101 north interchange has poor visibility in current weather conditions
                  </Typography>
                  <Typography variant="body2">
                    • South Bridge area has increased risk during peak hours (5-7 PM)
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Expected Traffic Changes:
                </Typography>
                <Box sx={{ pl: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    • <strong>+65%</strong> congestion expected downtown due to Music Festival starting at 7 PM
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    • <strong>+40%</strong> congestion on West Route due to reported roadwork
                  </Typography>
                  <Typography variant="body2">
                    • <strong>+25%</strong> congestion on Highway 5 due to rain conditions
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Button 
                  variant="contained" 
                  component={RouterLink} 
                  to="/predictions"
                  sx={{ mr: 2 }}
                >
                  View All Predictions
                </Button>
                <Button 
                  variant="outlined" 
                  component={RouterLink} 
                  to="/map"
                >
                  Open Map View
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Traffic Stats */}
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mt: 3 }}>
        <TimelineIcon sx={{ mr: 1 }} />
        Traffic Overview
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {trafficStats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.id}>
            <StatCard elevation={2}>
              <Typography variant="subtitle2" color="textSecondary">
                {stat.title}
              </Typography>
              <Typography variant="h4" sx={{ my: 1 }}>
                {stat.value}
              </Typography>
              <Typography 
                variant="body2" 
                color={
                  stat.trend === 'up' ? 'error.main' : 
                  stat.trend === 'down' ? 'success.main' : 
                  'textSecondary'
                }
              >
                {stat.trend === 'up' ? '↑' : stat.trend === 'down' ? '↓' : '–'} {stat.percent}%
              </Typography>
            </StatCard>
          </Grid>
        ))}
      </Grid>

      {/* Traffic Alerts */}
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <NotificationsIcon sx={{ mr: 1 }} />
        Recent Traffic Alerts
      </Typography>
      <Paper elevation={2} sx={{ mb: 4 }}>
        <List>
          {trafficAlerts.map((alert, index) => (
            <React.Fragment key={alert.id}>
              <ListItem alignItems="flex-start">
                <ListItemIcon>
                  <WarningIcon color={
                    alert.severity === 'high' ? 'error' : 
                    alert.severity === 'medium' ? 'warning' : 
                    'info'
                  } />
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="subtitle1" component="span">
                        {alert.type}
                      </Typography>
                      <AlertChip 
                        label={alert.severity === 'high' ? 'High' : alert.severity === 'medium' ? 'Medium' : 'Low'} 
                        size="small" 
                        severity={alert.severity}
                        sx={{ ml: 1 }}
                      />
                    </Box>
                  }
                  secondary={
                    <>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                        <LocationOnIcon fontSize="small" sx={{ mr: 0.5 }} />
                        <Typography variant="body2" component="span">
                          {alert.location}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        <AccessTimeIcon fontSize="small" sx={{ mr: 0.5 }} />
                        <Typography variant="body2" component="span">
                          {alert.time}
                        </Typography>
                        <CalendarTodayIcon fontSize="small" sx={{ ml: 1, mr: 0.5 }} />
                        <Typography variant="body2" component="span">
                          {alert.date}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {alert.description}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
              {index < trafficAlerts.length - 1 && <Divider variant="inset" component="li" />}
            </React.Fragment>
          ))}
        </List>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
          <Button variant="outlined">View All Alerts</Button>
        </Box>
      </Paper>

      {/* Featured Content */}
      <Typography variant="h6" gutterBottom>
        Quick Actions
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardActionArea>
              <CardMedia
                component="img"
                height="140"
                image="/images/report-incident.jpg"
                alt="Report Incident"
              />
              <CardContent>
                <Typography gutterBottom variant="h6" component="div">
                  Report Incident
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Report a new traffic incident or road hazard to help others
                </Typography>
              </CardContent>
            </CardActionArea>
          </StyledCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardActionArea>
              <CardMedia
                component="img"
                height="140"
                image="/images/plan-route.jpg"
                alt="Plan Route"
              />
              <CardContent>
                <Typography gutterBottom variant="h6" component="div">
                  Plan Your Route
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Get the fastest route with real-time traffic updates
                </Typography>
              </CardContent>
            </CardActionArea>
          </StyledCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardActionArea>
              <CardMedia
                component="img"
                height="140"
                image="/images/traffic-cameras.jpg"
                alt="Traffic Cameras"
              />
              <CardContent>
                <Typography gutterBottom variant="h6" component="div">
                  Traffic Cameras
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  View live traffic camera feeds from your area
                </Typography>
              </CardContent>
            </CardActionArea>
          </StyledCard>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardActionArea>
              <CardMedia
                component="img"
                height="140"
                image="/images/alerts-setup.jpg"
                alt="Setup Alerts"
              />
              <CardContent>
                <Typography gutterBottom variant="h6" component="div">
                  Setup Alerts
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Customize notifications for your frequent routes
                </Typography>
              </CardContent>
            </CardActionArea>
          </StyledCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard; 