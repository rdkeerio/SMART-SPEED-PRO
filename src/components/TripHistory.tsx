import { Trip, Unit } from '../types';
import { History, MapPin, Zap, Timer } from 'lucide-react';

interface TripHistoryProps {
  trips: Trip[];
  unit: Unit;
}

export function TripHistory({ trips, unit }: TripHistoryProps) {
  const conversionFactor = unit === 'kmh' ? 3.6 : 2.23694;
  const distFactor = unit === 'kmh' ? 0.001 : 0.000621371;

  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-white/20">
        <History size={48} strokeWidth={1} />
        <p className="mt-4 text-sm font-medium">No trips recorded yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {trips.map((trip) => (
        <div 
          key={trip.id}
          className="bg-[#15191E] border border-white/5 rounded-2xl p-4 flex flex-col gap-3"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white/60">
              {new Date(trip.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="flex items-center gap-1 text-[#00FFC2]">
              <Zap size={12} />
              <span className="text-sm font-bold">
                {Math.round(trip.maxSpeed * conversionFactor)} {unit === 'kmh' ? 'km/h' : 'mph'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1 text-white/30">
                <MapPin size={10} />
                <span className="text-[9px] uppercase font-bold">Dist</span>
              </div>
              <span className="text-sm font-medium text-white">
                {(trip.distance * distFactor).toFixed(2)} {unit === 'kmh' ? 'km' : 'mi'}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1 text-white/30">
                <Timer size={10} />
                <span className="text-[9px] uppercase font-bold">Time</span>
              </div>
              <span className="text-sm font-medium text-white">
                {Math.floor(trip.duration / 60)}m {trip.duration % 60}s
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1 text-white/30">
                <Zap size={10} className="opacity-50" />
                <span className="text-[9px] uppercase font-bold">Avg</span>
              </div>
              <span className="text-sm font-medium text-white">
                {Math.round(trip.avgSpeed * conversionFactor)} {unit === 'kmh' ? 'km/h' : 'mph'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
