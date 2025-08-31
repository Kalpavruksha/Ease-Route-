import { useState, useEffect } from 'react';

const useGeolocation = (options = {}) => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError(new Error('Geolocation is not supported by your browser'));
      setLoading(false);
      return;
    }

    const successHandler = (position) => {
      const { latitude, longitude } = position.coords;
      setLocation({
        latitude,
        longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
        coordinates: [latitude, longitude] // For Leaflet
      });
      setLoading(false);
    };

    const errorHandler = (error) => {
      setError(error);
      setLoading(false);
    };

    // Get initial location
    navigator.geolocation.getCurrentPosition(
      successHandler,
      errorHandler,
      options
    );

    // Set up continuous watching if needed
    const watchId = navigator.geolocation.watchPosition(
      successHandler,
      errorHandler,
      options
    );

    // Clean up
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [options]);

  return { location, error, loading };
};

export default useGeolocation; 