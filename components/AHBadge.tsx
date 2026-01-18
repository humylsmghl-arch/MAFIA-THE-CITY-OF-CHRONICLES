import React from 'react';

interface AHBadgeProps {
  balance: number;
  className?: string;
  animate?: boolean;
}

const AHBadge: React.FC<AHBadgeProps> = ({ balance, className = '', animate = false }) => {
  return (
    <div className={`flex flex-col items-start gap-0.5 ${className}`}>
      <span className="text-[7px] text-red-600 font-black uppercase tracking-[0.2em] leading-none ml-1 drop-shadow-sm">
        Assassin's Honor
      </span>
      <div className={`flex items-center gap-1.5 bg-zinc-950/60 border border-red-900/40 px-2 py-1 rounded-lg shadow-lg backdrop-blur-md`}>
        <div className={`relative flex items-center justify-center w-4 h-4 rounded-full bg-red-600 text-[6px] font-black shadow-[0_0_10px_rgba(220,38,38,0.5)] ${animate ? 'animate-bounce' : ''}`}>
          A.H
        </div>
        <span className="text-zinc-100 font-mono font-bold tracking-tight text-[11px]">
          {balance.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

export default AHBadge;