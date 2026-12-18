import { useCallback, useEffect, useRef, useState } from 'react';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useLiveGps() {
  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;
  const [permissionState, setPermissionState] = useState(isSupported ? 'idle' : 'unavailable');
  // 'idle' | 'requesting' | 'active' | 'paused' | 'denied' | 'unavailable' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [points, setPoints] = useState([]);
  const [distanceKm, setDistanceKm] = useState(0);
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState(null);
  const [accuracyMeters, setAccuracyMeters] = useState(null);
  const watchIdRef = useRef(null);
  const lastPointRef = useRef(null);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && isSupported) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, [isSupported]);

  useEffect(() => () => stopWatch(), [stopWatch]);

  const startWatching = useCallback(() => {
    if (!isSupported) {
      setPermissionState('unavailable');
      setErrorMsg('Geolocation is not supported on this device or browser.');
      return false;
    }

    stopWatch();
    setPermissionState('requesting');
    setErrorMsg('');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        const point = {
          lat: latitude,
          lng: longitude,
          accuracy: accuracy ?? null,
          timestamp: pos.timestamp || Date.now(),
        };

        setPermissionState('active');
        setErrorMsg('');
        setAccuracyMeters(accuracy ? Math.round(accuracy) : null);
        if (typeof speed === 'number' && Number.isFinite(speed) && speed >= 0) {
          setCurrentSpeedKmh(Math.round(speed * 3.6 * 10) / 10);
        }

        const prev = lastPointRef.current;
        if (prev) {
          const deltaKm = haversineKm(prev.lat, prev.lng, point.lat, point.lng);
          // Filter out obvious single-meter GPS jitter while keeping real movement.
          if (deltaKm >= 0.004 && deltaKm <= 0.5) {
            setDistanceKm((d) => Math.round((d + deltaKm) * 1000) / 1000);
            lastPointRef.current = point;
            setPoints((list) => [...list.slice(-299), point]);
          }
        } else {
          lastPointRef.current = point;
          setPoints((list) => [...list, point]);
        }
      },
      (err) => {
        stopWatch();
        if (err.code === 1) {
          setPermissionState('denied');
          setErrorMsg('Location permission was denied. Enable GPS access in your browser/app settings or use manual step & distance entry.');
        } else if (err.code === 2) {
          setPermissionState('unavailable');
          setErrorMsg('GPS position is currently unavailable. Move near an open window/outdoors or log steps manually.');
        } else if (err.code === 3) {
          setPermissionState('error');
          setErrorMsg('Location lookup timed out. You can retry GPS or log activity manually.');
        } else {
          setPermissionState('error');
          setErrorMsg(err.message || 'Location tracking encountered an error.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 12000,
      }
    );

    return true;
  }, [isSupported, stopWatch]);

  const pauseWatching = useCallback(() => {
    stopWatch();
    if (permissionState === 'active' || permissionState === 'requesting') {
      setPermissionState('paused');
    }
  }, [permissionState, stopWatch]);

  const resetTrack = useCallback(() => {
    stopWatch();
    lastPointRef.current = null;
    setPoints([]);
    setDistanceKm(0);
    setCurrentSpeedKmh(null);
    setAccuracyMeters(null);
    setErrorMsg('');
    setPermissionState(isSupported ? 'idle' : 'unavailable');
  }, [isSupported, stopWatch]);

  return {
    isSupported,
    permissionState,
    errorMsg,
    points,
    distanceKm,
    currentSpeedKmh,
    accuracyMeters,
    startWatching,
    pauseWatching,
    resetTrack,
  };
}
