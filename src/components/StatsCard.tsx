import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  color?: string;
}

export function StatsCard({ label, value, unit, icon: Icon, color = '#00FFC2' }: StatsCardProps) {
  return (
    <div className="bg-[#15191E]/80 backdrop-blur-md border border-white/5 p-4 rounded-2xl flex items-center gap-4">
      <div 
        className="p-3 rounded-xl bg-black/20"
        style={{ color }}
      >
        <Icon size={20} />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
          {label}
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-bold text-white leading-none">
            {value}
          </span>
          {unit && (
            <span className="text-[10px] text-white/30 font-medium uppercase">
              {unit}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
