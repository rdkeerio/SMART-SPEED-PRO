import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Navigation, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  Play, 
  Square, 
  RotateCcw,
  Zap,
  Timer,
  MapPin,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';
import { useSpeedometer } from './hooks/useSpeedometer';
import { Gauge } from './components/Gauge';
import { StatsCard } from './components/StatsCard';
import { TripHistory } from './components/TripHistory';
import { Unit } from './types';
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState<'cockpit' | 'history' | 'settings'>('cockpit');
  const [unit, setUnit] = useState<Unit>('kmh');
  const [speedLimit, setSpeedLimit] = useState(120);
  const [showSplash, setShowSplash] = useState(true);
  
  const { state, trips, startTracking, stopTracking, resetTracking } = useSpeedometer();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const tab = params.get('tab');

    if (action === 'start') {
      startTracking();
    }
    if (tab === 'history') {
      setActiveTab('history');
    }
    
    // Clear URL params to prevent re-triggering on refresh
    if (action || tab) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const conversionFactor = unit === 'kmh' ? 3.6 : 2.23694;
  const distFactor = unit === 'kmh' ? 0.001 : 0.000621371;

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-[#0B0E11] flex flex-col items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          <div className="w-32 h-32 rounded-full border-4 border-[#00FFC2] flex items-center justify-center shadow-[0_0_30px_#00FFC2]">
            <Navigation size={64} className="text-[#00FFC2]" />
          </div>
          <motion.div 
            className="absolute inset-0 rounded-full border-4 border-[#00FFC2] opacity-20"
            animate={{ scale: [1, 1.5], opacity: [0.2, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-2xl font-bold text-white tracking-[0.2em] uppercase"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
        >
          Smart Speedometer
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-2 text-[#00FFC2] text-xs font-medium tracking-widest uppercase opacity-60"
        >
          System Calibration...
        </motion.p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E11] text-white font-sans selection:bg-[#00FFC2]/30 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold tracking-tight" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            SMART SPEED <span className="text-[#00FFC2]">PRO</span>
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className={`w-2 h-2 rounded-full ${state.isTracking ? 'bg-[#00FFC2] animate-pulse' : 'bg-white/20'}`} />
            <span className="text-[10px] uppercase tracking-widest font-bold opacity-40">
              {state.isTracking ? 'Live Tracking' : 'Standby'}
            </span>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('settings')}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
        >
          <SettingsIcon size={20} className="text-white/60" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'cockpit' && (
            <motion.div
              key="cockpit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-8"
            >
              <div className="mt-4">
                <Gauge 
                  speed={state.currentSpeed} 
                  unit={unit} 
                  limit={speedLimit} 
                />
              </div>

              {/* Controls */}
              <div className="flex gap-4 w-full max-w-sm">
                {!state.isTracking ? (
                  <button 
                    onClick={startTracking}
                    className="flex-1 bg-[#00FFC2] text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,194,0.3)] hover:brightness-110 transition-all active:scale-95"
                  >
                    <Play size={20} fill="currentColor" />
                    START TRIP
                  </button>
                ) : (
                  <button 
                    onClick={stopTracking}
                    className="flex-1 bg-[#FF3131] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,49,49,0.3)] hover:brightness-110 transition-all active:scale-95"
                  >
                    <Square size={20} fill="currentColor" />
                    STOP TRIP
                  </button>
                )}
                <button 
                  onClick={resetTracking}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all active:scale-95"
                >
                  <RotateCcw size={24} className="text-white/60" />
                </button>
              </div>

              {/* Live Stats Grid */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                <StatsCard 
                  label="Max Speed" 
                  value={Math.round(state.maxSpeed * conversionFactor)} 
                  unit={unit === 'kmh' ? 'km/h' : 'mph'}
                  icon={Zap}
                  color="#FFD700"
                />
                <StatsCard 
                  label="Avg Speed" 
                  value={Math.round(state.avgSpeed * conversionFactor)} 
                  unit={unit === 'kmh' ? 'km/h' : 'mph'}
                  icon={TrendingUp}
                  color="#00FFC2"
                />
                <StatsCard 
                  label="Distance" 
                  value={(state.distance * distFactor).toFixed(2)} 
                  unit={unit === 'kmh' ? 'km' : 'mi'}
                  icon={MapPin}
                  color="#FF3131"
                />
                <StatsCard 
                  label="Duration" 
                  value={`${Math.floor(state.elapsedTime / 60000)}:${String(Math.floor((state.elapsedTime % 60000) / 1000)).padStart(2, '0')}`} 
                  icon={Timer}
                  color="#FFFFFF"
                />
              </div>

              {/* Real-time Graph */}
              {state.history.length > 0 && (
                <div className="w-full max-w-sm h-32 bg-[#15191E]/50 rounded-2xl p-4 border border-white/5">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={state.history}>
                      <Line 
                        type="monotone" 
                        dataKey="speed" 
                        stroke="#00FFC2" 
                        strokeWidth={2} 
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-sm mx-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Trip History</h3>
                <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  {trips.length} Trips
                </span>
              </div>
              <TripHistory trips={trips} unit={unit} />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-sm mx-auto space-y-8"
            >
              <h3 className="text-xl font-bold">Settings</h3>
              
              <div className="space-y-4">
                <label className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Unit System</label>
                <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
                  <button 
                    onClick={() => setUnit('kmh')}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${unit === 'kmh' ? 'bg-[#00FFC2] text-black' : 'text-white/60'}`}
                  >
                    Metric (KM/H)
                  </button>
                  <button 
                    onClick={() => setUnit('mph')}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${unit === 'mph' ? 'bg-[#00FFC2] text-black' : 'text-white/60'}`}
                  >
                    Imperial (MPH)
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Speed Warning</label>
                  <span className="text-sm font-bold text-[#FF3131]">{speedLimit} {unit === 'kmh' ? 'KM/H' : 'MPH'}</span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="240" 
                  value={speedLimit}
                  onChange={(e) => setSpeedLimit(Number(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00FFC2]"
                />
                <p className="text-[10px] text-white/30 italic">Triggers visual alerts when exceeded</p>
              </div>

              <div className="p-4 bg-[#15191E] rounded-2xl border border-white/5 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#00FFC2]/10 text-[#00FFC2]">
                  <ShieldAlert size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">GPS Permissions</span>
                  <span className="text-xs text-white/40">Status: Authorized</span>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <p className="text-[10px] text-center text-white/20 uppercase tracking-[0.3em]">Smart Speedometer Pro v1.0.0</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#0B0E11]/80 backdrop-blur-xl border-t border-white/5 px-8 py-4 flex justify-between items-center z-40">
        <button 
          onClick={() => setActiveTab('cockpit')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'cockpit' ? 'text-[#00FFC2]' : 'text-white/40'}`}
        >
          <Navigation size={24} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Cockpit</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'history' ? 'text-[#00FFC2]' : 'text-white/40'}`}
        >
          <HistoryIcon size={24} />
          <span className="text-[9px] font-bold uppercase tracking-widest">History</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'settings' ? 'text-[#00FFC2]' : 'text-white/40'}`}
        >
          <SettingsIcon size={24} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Settings</span>
        </button>
      </nav>

      {/* Speed Warning Overlay */}
      <AnimatePresence>
        {state.currentSpeed * conversionFactor >= speedLimit && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none border-[12px] border-[#FF3131]/30 z-30 animate-pulse"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
