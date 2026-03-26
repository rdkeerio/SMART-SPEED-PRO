export type Unit = 'kmh' | 'mph';

export interface Trip {
  id: string;
  date: number;
  duration: number; // seconds
  distance: number; // meters
  maxSpeed: number; // m/s
  avgSpeed: number; // m/s
  speedData: { time: number; speed: number }[];
}

export interface SpeedState {
  currentSpeed: number; // m/s
  maxSpeed: number; // m/s
  avgSpeed: number; // m/s
  distance: number; // meters
  startTime: number | null;
  elapsedTime: number; // ms
  isTracking: boolean;
  history: { time: number; speed: number }[];
}
