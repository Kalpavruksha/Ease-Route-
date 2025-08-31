import React, { createContext, useContext } from 'react';
import useGeolocation from '../hooks/useGeolocation';

// Create context
const LocationContext = createContext(null);

// Provider component
export const LocationProvider = ({ children }) => {
  const geolocation = useGeolocation({
    enableHighAccuracy: true,
    maximumAge: 10000, // 10 seconds
    timeout: 5000
  });

  return (
    <LocationContext.Provider value={geolocation}>
      {children}
    </LocationContext.Provider>
  );
};

// Hook to use the location context
export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === null) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export default LocationContext; 