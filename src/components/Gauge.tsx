import { motion } from 'motion/react';
import { Unit } from '../types';

interface GaugeProps {
  speed: number; // in m/s
  unit: Unit;
  limit: number;
}

export function Gauge({ speed, unit, limit }: GaugeProps) {
  const conversionFactor = unit === 'kmh' ? 3.6 : 2.23694;
  const displaySpeed = speed * conversionFactor;
  const maxDisplay = unit === 'kmh' ? 240 : 150;
  
  // Angle from -120 to 120 degrees
  const angle = Math.min((displaySpeed / maxDisplay) * 240 - 120, 120);
  
  const getNeedleColor = () => {
    if (displaySpeed >= limit) return '#FF3131'; // Electric Red
    if (displaySpeed >= limit * 0.7) return '#FFD700'; // Vivid Yellow
    return '#00FFC2'; // Neon Cyan
  };

  const color = getNeedleColor();

  return (
    <div className="relative w-72 h-72 flex items-center justify-center">
      {/* Background Circle */}
      <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#1A1F24"
          strokeWidth="8"
          strokeDasharray="212 283"
          strokeLinecap="round"
          className="opacity-50"
        />
        {/* Active Progress */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${Math.max(0, (displaySpeed / maxDisplay) * 212)} 283`}
          strokeLinecap="round"
          initial={false}
          animate={{ stroke: color }}
          transition={{ duration: 0.5 }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>

      {/* Needle */}
      <motion.div
        className="absolute w-1 h-32 origin-bottom rounded-full"
        style={{ 
          bottom: '50%',
          backgroundColor: color,
          boxShadow: `0 0 15px ${color}`,
        }}
        animate={{ rotate: angle }}
        transition={{ type: 'spring', stiffness: 50, damping: 15 }}
      />

      {/* Center Readout */}
      <div className="absolute flex flex-col items-center justify-center text-white">
        <motion.span 
          className="text-7xl font-bold tracking-tighter"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
          animate={{ color }}
        >
          {Math.round(displaySpeed)}
        </motion.span>
        <span className="text-sm font-medium opacity-50 uppercase tracking-widest">
          {unit === 'kmh' ? 'km/h' : 'mph'}
        </span>
      </div>

      {/* Ticks */}
      {[...Array(11)].map((_, i) => {
        const tickAngle = (i / 10) * 240 - 120;
        const val = Math.round((i / 10) * maxDisplay);
        return (
          <div
            key={i}
            className="absolute w-full h-full pointer-events-none"
            style={{ transform: `rotate(${tickAngle}deg)` }}
          >
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-white/20" />
            <div 
              className="absolute top-8 left-1/2 -translate-x-1/2 text-[10px] font-mono opacity-30"
              style={{ transform: `rotate(${-tickAngle}deg)` }}
            >
              {val}
            </div>
          </div>
        );
      })}
    </div>
  );
}
