import { useState, useEffect, useRef, useCallback } from 'react';
import { SpeedState, Trip } from '../types';

const STORAGE_KEY = 'speedometer_trips';

export function useSpeedometer() {
  const [state, setState] = useState<SpeedState>({
    currentSpeed: 0,
    maxSpeed: 0,
    avgSpeed: 0,
    distance: 0,
    startTime: null,
    elapsedTime: 0,
    isTracking: false,
    history: [],
  });

  const [trips, setTrips] = useState<Trip[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const watchId = useRef<number | null>(null);
  const lastPos = useRef<GeolocationCoordinates | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const saveTrip = useCallback(() => {
    if (state.distance > 0 || state.maxSpeed > 0) {
      const newTrip: Trip = {
        id: crypto.randomUUID(),
        date: Date.now(),
        duration: Math.floor(state.elapsedTime / 1000),
        distance: state.distance,
        maxSpeed: state.maxSpeed,
        avgSpeed: state.avgSpeed,
        speedData: state.history,
      };
      const updatedTrips = [newTrip, ...trips].slice(0, 50);
      setTrips(updatedTrips);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTrips));
    }
  }, [state, trips]);

  const startTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setState(prev => ({
      ...prev,
      isTracking: true,
      startTime: Date.now(),
      elapsedTime: 0,
      currentSpeed: 0,
      maxSpeed: 0,
      avgSpeed: 0,
      distance: 0,
      history: [],
    }));

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const { speed, latitude, longitude, accuracy } = position.coords;
        
        // Speed is in m/s. If null, we might need to calculate it from distance/time
        // but modern mobile browsers usually provide it.
        const currentSpeed = speed || 0;

        setState(prev => {
          let newDistance = prev.distance;
          if (lastPos.current) {
            // Calculate distance between points if speed is not provided or for redundancy
            const d = calculateDistance(
              lastPos.current.latitude,
              lastPos.current.longitude,
              latitude,
              longitude
            );
            // Only add if accuracy is reasonable
            if (accuracy < 30) newDistance += d;
          }
          lastPos.current = position.coords;

          const newMax = Math.max(prev.maxSpeed, currentSpeed);
          const newHistory = [...prev.history, { time: Date.now(), speed: currentSpeed }].slice(-100);
          
          return {
            ...prev,
            currentSpeed,
            maxSpeed: newMax,
            distance: newDistance,
            history: newHistory,
          };
        });
      },
      (error) => console.error(error),
      { enableHighAccuracy: true }
    );

    timerRef.current = setInterval(() => {
      setState(prev => {
        const elapsed = prev.startTime ? Date.now() - prev.startTime : 0;
        const avg = prev.distance / (elapsed / 1000 || 1);
        return { ...prev, elapsedTime: elapsed, avgSpeed: avg };
      });
    }, 1000);
  };

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    saveTrip();
    setState(prev => ({ ...prev, isTracking: false, currentSpeed: 0 }));
    lastPos.current = null;
  };

  const resetTracking = () => {
    stopTracking();
    setState({
      currentSpeed: 0,
      maxSpeed: 0,
      avgSpeed: 0,
      distance: 0,
      startTime: null,
      elapsedTime: 0,
      isTracking: false,
      history: [],
    });
  };

  useEffect(() => {
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return { state, trips, startTracking, stopTracking, resetTracking };
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}
