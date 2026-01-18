
import React from 'react';

interface AHBadgeProps {
  balance: number;
  className?: string;
  animate?: boolean;
}

const AHBadge: React.FC<AHBadgeProps> = ({ balance, className = '', animate = false }) => {
  return (
    <div className={`flex items-center gap-2 bg-zinc-950/80 border border-red-900/40 px-4 py-2 rounded-2xl shadow-lg backdrop-blur-md ${className}`}>
      <div className={`relative flex items-center justify-center w-6 h-6 rounded-full bg-red-600 text-[10px] font-black shadow-[0_0_15px_rgba(220,38,38,0.5)] ${animate ? 'animate-bounce' : ''}`}>
        A.H
      </div>
      <span className="text-zinc-100 font-mono font-bold tracking-tight text-sm">
        {balance.toLocaleString()}
      </span>
    </div>
  );
};

export default AHBadge;
