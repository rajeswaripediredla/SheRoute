import { useCallback, useEffect, useRef, useState } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('prompt');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const watchIdRef = useRef(null);

  const requestCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        const msg = 'Geolocation is not supported by your browser.';
        setError(msg);
        setPermissionStatus('unsupported');
        reject(new Error(msg));
        return;
      }

      setLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy || 0),
            timestamp: pos.timestamp,
          };
          setLocation(coords);
          setPermissionStatus('granted');
          setLoading(false);
          resolve(coords);
        },
        (geoErr) => {
          const msg =
            geoErr.code === 1
              ? 'Location permission was denied. Enable browser location access or enter coordinates manually.'
              : 'Unable to retrieve current location right now.';
          setError(msg);
          setPermissionStatus(geoErr.code === 1 ? 'denied' : 'error');
          setLoading(false);
          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
      );
    });
  }, []);

  const startWatching = useCallback((onUpdate) => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy || 0),
          timestamp: pos.timestamp,
        };
        setLocation(coords);
        setPermissionStatus('granted');
        setError(null);
        if (typeof onUpdate === 'function') {
          onUpdate(coords);
        }
      },
      (geoErr) => {
        setError(
          geoErr.code === 1
            ? 'Location permission denied.'
            : 'Live GPS signal temporarily unavailable.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, []);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    location,
    setLocation,
    permissionStatus,
    error,
    loading,
    requestCurrentLocation,
    startWatching,
    stopWatching,
  };
}
