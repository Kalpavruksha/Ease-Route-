import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, Button, Alert, CircularProgress, IconButton, Chip } from '@mui/material';
import { LayersOutlined, MyLocation, Warning as WarningIcon, ReportProblem, DirectionsCar, GpsFixed } from '@mui/icons-material';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { useLocation } from '../contexts/LocationContext';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom marker icons
const accidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const constructionIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const congestionIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to recenter map
function RecenterMap({ position }) {
  const map = useMap();
  
  useEffect(() => {
    if (position) {
      try {
        map.flyTo(position, map.getZoom() || 13);
        // Enable all map interactions explicitly
        map.dragging.enable();
        map.touchZoom.enable();
        map.doubleClickZoom.enable();
        map.scrollWheelZoom.enable();
        map.keyboard.enable();
      } catch (error) {
        console.error("Error moving map:", error);
      }
    }
  }, [map, position]);
  
  return null;
}

// Near the top of the file, after the imports, add this CSS fix
// Fix map interaction issues with custom styling
const mapContainerStyle = {
  height: '100%',
  width: '100%',
  zIndex: 1,
  cursor: 'grab',
  touchAction: 'none'  // This is particularly important for touch devices
};

// Add a new custom component to handle map interactions
function MapInteractionHandler() {
  const map = useMap();
  
  useEffect(() => {
    if (!map) return;
    
    // Force the map to invalidate its size
    map.invalidateSize();
    
    // Enable all interactions
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.scrollWheelZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
    
    // Fix for touch interaction
    const container = map.getContainer();
    container.style.touchAction = 'none';
    
    // Add event listeners to ensure focus
    container.addEventListener('click', () => {
      container.focus();
    });
    
    // Fix for some browsers where the map might not get proper events
    document.addEventListener('mouseup', () => {
      map.dragging.enable();
    });
    
    return () => {
      document.removeEventListener('mouseup', () => {
        map.dragging.enable();
      });
    };
  }, [map]);
  
  return null;
}

const MapView = ({ alerts = [], socket }) => {
  const { location, loading: locationLoading } = useLocation();
  const [mapLoading, setMapLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([40.7128, -74.0060]); // Default to NYC
  const [trafficData, setTrafficData] = useState([]);
  const [mapKey, setMapKey] = useState(Date.now()); // For forcing re-render of map
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [showAccidentZonesPanel, setShowAccidentZonesPanel] = useState(false);
  
  const mapRef = useRef(null);

  // Function to ensure map is properly initialized
  const whenCreated = useCallback((map) => {
    mapRef.current = map;
    
    // Force the map to recognize its container size
    setTimeout(() => {
      map.invalidateSize();
      
      // Enable all controls
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
      
      console.log("Map initialized and controls enabled");
    }, 100);
  }, []);

  // Function to specifically handle clicking on the map container to ensure focus
  const handleMapContainerClick = () => {
    if (mapRef.current) {
      mapRef.current.getContainer().focus();
      console.log("Map container focused");
    }
  };

  // Mock traffic alerts for demo
  const mockAlerts = [
    {
      id: 1,
      type: 'accident',
      description: 'Multi-vehicle accident, right lane blocked',
      severity: 'high',
      location: [40.7128, -74.0160], // Near NYC
      timestamp: new Date(),
      radius: 300
    },
    {
      id: 2,
      type: 'construction',
      description: 'Road work on Main St, expect delays',
      severity: 'medium',
      location: [40.7128, -73.9860], // Near NYC
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
      radius: 200
    },
    {
      id: 3,
      type: 'congestion',
      description: 'Heavy traffic due to rush hour',
      severity: 'medium',
      location: [40.7228, -74.0060], // Near NYC
      timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
      radius: 500
    }
  ];
  
  // Combine real alerts with mock alerts for demo
  const allAlerts = [...(alerts.length > 0 ? alerts : []), ...mockAlerts];

  // Generate mock traffic data on first load
  useEffect(() => {
    // Simulate traffic flow with congestion points
    const generateTrafficData = () => {
      // Major roads
      const roads = [
        // Horizontal roads
        { start: [40.7128, -74.0260], end: [40.7128, -73.9860], congestion: 'medium' },
        { start: [40.7228, -74.0160], end: [40.7228, -73.9960], congestion: 'high' },
        { start: [40.7028, -74.0160], end: [40.7028, -73.9960], congestion: 'low' },
        
        // Vertical roads
        { start: [40.7028, -74.0060], end: [40.7228, -74.0060], congestion: 'medium' },
        { start: [40.7028, -73.9960], end: [40.7228, -73.9960], congestion: 'high' },
        { start: [40.7028, -74.0160], end: [40.7228, -74.0160], congestion: 'low' },
      ];
      
      setTrafficData(roads);
    };
    
    generateTrafficData();
  }, []);
  
  // Update when location changes
  useEffect(() => {
    if (location && location.coordinates) {
      setMapCenter(location.coordinates);
    }
  }, [location]);
  
  // Update traffic data periodically to simulate real-time changes
  useEffect(() => {
    const updateTrafficData = () => {
      setTrafficData(prev => prev.map(road => {
        // Randomly change congestion levels to simulate traffic changes
        const random = Math.random();
        let newCongestion = road.congestion;
        
        if (random < 0.2) {
          newCongestion = 'low';
        } else if (random < 0.5) {
          newCongestion = 'medium';
        } else if (random < 0.8) {
          newCongestion = 'high';
        }
        
        return { ...road, congestion: newCongestion };
      }));
    };
    
    const trafficInterval = setInterval(updateTrafficData, 5000); // Update every 5 seconds
    
    // Listen for real-time alerts from socket if available
    if (socket) {
      socket.on('new-alert', (newAlert) => {
        console.log('New alert received:', newAlert);
        // In a real app, we would add this to the alerts array
        // For demo, we'll just force a map redraw
        setMapKey(Date.now());
      });
    }
    
    return () => {
      clearInterval(trafficInterval);
      if (socket) {
        socket.off('new-alert');
      }
    };
  }, [socket]);
  
  // Handle clicking on an alert in the sidebar
  const handleAlertClick = (alertId, location) => {
    setSelectedAlertId(alertId);
    if (location) {
      setMapCenter(location);
    }
  };

  // Report new traffic alert
  const reportAlert = () => {
    if (!location) {
      alert('Please allow location access to report an alert');
      return;
    }
    
    // In a real app, this would open a modal or form
    alert('This would open a form to report a new traffic alert near your location');
    
    // If we had a working form and socket:
    /*
    const newAlert = {
      type: 'congestion',
      description: 'User reported congestion',
      severity: 'medium',
      location: location.coordinates,
      timestamp: new Date()
    };
    socket.emit('report-alert', newAlert);
    */
  };

  // Render road segments with different colors based on congestion
  const renderTrafficData = () => {
    return trafficData.map((road, index) => {
      let color;
      let weight = 4;
      
      switch(road.congestion) {
        case 'high':
          color = '#ff0000'; // Red
          weight = 5;
          break;
        case 'medium':
          color = '#ffa500'; // Orange
          weight = 4;
          break;
        case 'low':
          color = '#00ff00'; // Green
          weight = 3;
          break;
        default:
          color = '#00ff00'; // Green
      }
      
      // Create polyline for the road segment
      return (
        <polyline
          key={index}
          positions={[road.start, road.end]}
          color={color}
          weight={weight}
        />
      );
    });
  };

  // Generate accident-prone zones
  const getAccidentZones = () => {
    // If we have real location data, create zones around the user's location
    if (location && location.coordinates) {
      const [lat, lng] = location.coordinates;
      return [
        {
          id: 'zone1',
          location: [lat + 0.01, lng + 0.01], // Near user location
          radius: 500,
          severity: 'high',
          description: 'High accident zone: 12 accidents in last month',
          type: 'accident_zone'
        },
        {
          id: 'zone2',
          location: [lat - 0.008, lng + 0.005], // Near user location
          radius: 400,
          severity: 'medium',
          description: 'Medium risk zone: 7 accidents in last month',
          type: 'accident_zone'
        },
        {
          id: 'zone3',
          location: [lat + 0.005, lng - 0.01], // Near user location
          radius: 300,
          severity: 'high',
          description: 'School zone: High traffic accident risk during peak hours',
          type: 'accident_zone'
        }
      ];
    }
    
    // Default zones if no location data
    return [
      {
        id: 'zone1',
        location: [40.7128, -74.0160], // NYC default
        radius: 500,
        severity: 'high',
        description: 'High accident zone: 12 accidents in last month',
        type: 'accident_zone'
      },
      {
        id: 'zone2',
        location: [40.7228, -74.0060], // NYC default
        radius: 400,
        severity: 'medium',
        description: 'Medium risk zone: 7 accidents in last month',
        type: 'accident_zone'
      }
    ];
  };

  // Get accident zones
  const accidentZones = getAccidentZones();

  // Combine all alerts and accident zones
  const allAlertsAndZones = [...allAlerts, ...accidentZones];

  // Get marker icon based on alert type
  const getMarkerIcon = (type) => {
    switch(type) {
      case 'accident':
        return accidentIcon;
      case 'construction':
        return constructionIcon;
      case 'congestion':
        return congestionIcon;
      case 'accident_zone':
        // Create a more visible icon for accident zones
        return new L.Icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [30, 46], // Bigger icon
          iconAnchor: [15, 46],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        });
      default:
        return new L.Icon.Default();
    }
  };

  // Get color based on alert severity
  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high':
        return '#ff0000'; // Red
      case 'medium':
        return '#ffa500'; // Orange
      case 'low':
        return '#00ff00'; // Green
      default:
        return '#00ff00'; // Green
    }
  };

  // Add this function to zoom to an accident zone
  const zoomToAccidentZone = (location) => {
    setMapCenter(location);
    // If we had direct access to the map reference, we could set zoom level directly
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Traffic Map View
      </Typography>
      
      <Grid container spacing={3}>
        {/* Map Container */}
        <Grid item xs={12} md={8}>
          <Paper 
            className="map-container" 
            onClick={handleMapContainerClick}
            sx={{ 
              height: '70vh',
              mb: 3,
              position: 'relative',
              '& .leaflet-container': {
                height: '100%',
                width: '100%',
                zIndex: 1,
                cursor: 'grab'
              }
            }}
          >
            {locationLoading || mapLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <CircularProgress />
              </Box>
            ) : (
              <MapContainer 
                center={mapCenter} 
                zoom={13} 
                style={mapContainerStyle}
                key={mapKey}
                zoomControl={false} 
                doubleClickZoom={true}
                scrollWheelZoom={true}
                dragging={true}
                attributionControl={true}
                touchZoom={true}
                whenCreated={whenCreated}
              >
                {/* Interaction handler for fixing map issues */}
                <MapInteractionHandler />
                
                {/* Base map layer */}
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Add zoom control with custom position */}
                <ZoomControl position="topright" />
                
                {/* Recenter when map center changes */}
                <RecenterMap position={mapCenter} />
                
                {/* User location marker */}
                {location && location.coordinates && (
                  <Marker 
                    position={location.coordinates}
                    icon={new L.Icon.Default()}
                  >
                    <Popup>
                      <b>Your Location</b>
                    </Popup>
                  </Marker>
                )}
                
                {/* Traffic alerts markers and accident zones */}
                {allAlertsAndZones.map((alert) => (
                  <React.Fragment key={alert.id}>
                    <Marker 
                      position={alert.location}
                      icon={getMarkerIcon(alert.type)}
                    >
                      <Popup>
                        <Typography variant="subtitle2">{alert.type === 'accident_zone' ? 'ACCIDENT ZONE' : alert.type.toUpperCase()}</Typography>
                        <Typography variant="body2">{alert.description}</Typography>
                        <Typography variant="caption">
                          {alert.timestamp ? new Date(alert.timestamp).toLocaleTimeString() : ''} 
                          {alert.timestamp ? ' • ' : ''} 
                          Severity: {alert.severity}
                        </Typography>
                      </Popup>
                    </Marker>
                    
                    {/* Impact radius circles */}
                    <Circle 
                      center={alert.location}
                      radius={alert.radius || 200}
                      pathOptions={{
                        color: getSeverityColor(alert.severity),
                        fillColor: getSeverityColor(alert.severity),
                        fillOpacity: alert.type === 'accident_zone' ? 0.4 : 0.2, // More visible for accident zones
                        weight: alert.type === 'accident_zone' ? 3 : 1 // Thicker border for accident zones
                      }}
                    />
                  </React.Fragment>
                ))}
                
                {/* Render traffic data (road segments) */}
                {renderTrafficData()}
              </MapContainer>
            )}
            
            {/* Map controls */}
            <Box sx={{ position: 'absolute', top: '6rem', right: '3rem', zIndex: 1000 }}>
              <Paper sx={{ p: 1 }}>
                <IconButton 
                  onClick={() => location && setMapCenter(location.coordinates)}
                  title="Center on your location"
                >
                  <MyLocation />
                </IconButton>
                <IconButton 
                  title="Show accident zones"
                  onClick={() => setShowAccidentZonesPanel(!showAccidentZonesPanel)}
                >
                  <WarningIcon color={showAccidentZonesPanel ? "error" : "inherit"} />
                </IconButton>
                <IconButton title="Change map style (would toggle between map styles)">
                  <LayersOutlined />
                </IconButton>
              </Paper>
            </Box>
          </Paper>
          
          {/* Accident Zones Quick Access Panel */}
          {showAccidentZonesPanel && (
            <Paper sx={{ 
              position: 'absolute', 
              top: '6rem', 
              right: '7rem', 
              zIndex: 1000, 
              p: 2, 
              width: 250,
              maxHeight: '60vh',
              overflow: 'auto'
            }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                <WarningIcon color="error" sx={{ mr: 1 }} />
                Accident Zones
              </Typography>
              
              {accidentZones.map(zone => (
                <Box 
                  key={zone.id} 
                  sx={{ 
                    mb: 1, 
                    p: 1, 
                    borderLeft: '4px solid', 
                    borderColor: getSeverityColor(zone.severity),
                    bgcolor: 'background.paper',
                    borderRadius: 1,
                    cursor: 'pointer'
                  }}
                  onClick={() => zoomToAccidentZone(zone.location)}
                >
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {zone.description.split(':')[0]}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Click to view zone
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                    <GpsFixed fontSize="small" sx={{ mr: 0.5, fontSize: 14 }} />
                    <Typography variant="caption">
                      Navigate to zone
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Paper>
          )}
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" gutterBottom>
              <b>Legend:</b>
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip icon={<WarningIcon />} label="Accident" color="error" size="small" />
              <Chip icon={<ReportProblem />} label="Construction" color="warning" size="small" />
              <Chip icon={<DirectionsCar />} label="Congestion" color="info" size="small" />
              <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                <Box sx={{ width: 20, height: 5, backgroundColor: '#ff0000', mr: 1 }} />
                <Typography variant="body2">Heavy Traffic</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ width: 20, height: 5, backgroundColor: '#ffa500', mr: 1 }} />
                <Typography variant="body2">Moderate Traffic</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ width: 20, height: 5, backgroundColor: '#00ff00', mr: 1 }} />
                <Typography variant="body2">Light Traffic</Typography>
              </Box>
            </Box>
          </Box>
        </Grid>
        
        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Current Alerts */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Traffic Alerts ({allAlertsAndZones.length})
              </Typography>
              
              {allAlertsAndZones.length > 0 ? (
                <Box sx={{ maxHeight: '30vh', overflow: 'auto' }}>
                  {allAlertsAndZones.map((alert) => (
                    <Box 
                      key={alert.id} 
                      sx={{ 
                        mb: 1, 
                        p: 1, 
                        bgcolor: selectedAlertId === alert.id ? 'action.selected' : 'background.paper', 
                        borderLeft: '4px solid', 
                        borderColor: getSeverityColor(alert.severity),
                        cursor: 'pointer'
                      }}
                      onClick={() => handleAlertClick(alert.id, alert.location)}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="subtitle2">{alert.type === 'accident_zone' ? 'ACCIDENT ZONE' : alert.type.toUpperCase()}</Typography>
                        <Chip 
                          label={alert.severity.toUpperCase()} 
                          size="small"
                          color={
                            alert.severity === 'high' ? 'error' : 
                            alert.severity === 'medium' ? 'warning' : 
                            'success'
                          }
                        />
                      </Box>
                      <Typography variant="body2">{alert.description}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No active alerts at this time.
                </Typography>
              )}
            </CardContent>
          </Card>
          
          {/* Report Alert */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Report Traffic Alert
              </Typography>
              <Button 
                variant="contained" 
                color="primary"
                fullWidth
                onClick={reportAlert}
              >
                Report New Alert
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MapView; 