
import React from 'react';
import { Role } from '../types';
import { ROLE_GOALS } from '../constants';

interface RoleRevealProps {
  role: Role;
  onConfirm: () => void;
}

const RoleReveal: React.FC<RoleRevealProps> = ({ role, onConfirm }) => {
  const getRoleConfig = () => {
    switch (role) {
      case Role.MAFIA:
        return {
          color: 'text-red-600',
          accent: 'text-red-500',
          bg: 'bg-red-950/30',
          border: 'border-red-600/50',
          icon: 'fa-knife',
          shadow: 'shadow-[0_0_50px_rgba(153,27,27,0.4)]',
          title: 'THE EXECUTIONER',
          isBloody: true,
          quote: "Blood leaves a stain that never truly fades."
        };
      case Role.DOCTOR:
        return {
          color: 'text-emerald-500',
          accent: 'text-emerald-400',
          bg: 'bg-emerald-950/20',
          border: 'border-emerald-900/50',
          icon: 'fa-house-medical',
          shadow: 'shadow-emerald-900/40',
          title: 'THE GUARDIAN',
          isBloody: false,
          quote: "A single life saved is a city preserved."
        };
      case Role.DETECTIVE:
        return {
          color: 'text-blue-500',
          accent: 'text-blue-400',
          bg: 'bg-blue-950/20',
          border: 'border-blue-900/50',
          icon: 'fa-magnifying-glass',
          shadow: 'shadow-blue-900/40',
          title: 'THE OBSERVER',
          isBloody: false,
          quote: "The truth is hidden in the shadows of lies."
        };
      default:
        return {
          color: 'text-zinc-400',
          accent: 'text-zinc-500',
          bg: 'bg-zinc-900/40',
          border: 'border-zinc-800',
          icon: 'fa-user-group',
          shadow: 'shadow-zinc-900/40',
          title: 'THE COMMONER',
          isBloody: false,
          quote: "Survival is the only victory for the innocent."
        };
    }
  };

  const config = getRoleConfig();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/98 backdrop-blur-2xl animate-in fade-in duration-1000 overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {config.isBloody ? (
          <>
            <div className="absolute top-[10%] left-[20%] w-96 h-96 bg-red-900/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[20%] right-[15%] w-[30rem] h-[30rem] bg-red-950/40 rounded-full blur-[150px]"></div>
            <div className="absolute top-[50%] right-[30%] w-64 h-64 bg-red-800/10 rounded-full blur-[80px]"></div>
            
            {/* Visual Splatters */}
            <div className="absolute top-[5%] left-[5%] w-48 h-48 blood-splatter opacity-80 scale-150 rotate-12"></div>
            <div className="absolute bottom-[10%] right-[5%] w-64 h-64 blood-splatter opacity-70 scale-110 -rotate-45"></div>
            <div className="absolute top-[60%] left-[10%] w-32 h-32 blood-splatter opacity-40 scale-125 rotate-90"></div>
          </>
        ) : (
          <>
            <div className={`absolute -top-1/4 -left-1/4 w-full h-full rounded-full opacity-10 blur-[120px] ${config.bg}`}></div>
            <div className={`absolute -bottom-1/4 -right-1/4 w-full h-full rounded-full opacity-10 blur-[120px] ${config.bg}`}></div>
          </>
        )}
      </div>

      <div className={`relative max-w-sm w-full mx-4 p-12 rounded-[3.5rem] border-2 ${config.border} ${config.bg} text-center shadow-2xl ${config.shadow} animate-in zoom-in-95 slide-in-from-bottom-10 duration-700`}>
        {/* The Edge / Bloody Icon Section */}
        <div className="mb-12 relative group">
          <div className={`w-28 h-28 mx-auto rounded-full flex items-center justify-center border-4 ${config.border} bg-black/80 shadow-inner relative z-10 overflow-visible`}>
            <i className={`fa-solid ${config.icon} text-5xl transition-transform group-hover:scale-110 duration-500 ${config.isBloody ? 'blood-soaked' : config.color}`}></i>
            
            {/* Knife Edge Blood Animation - VISCERAL DRIP */}
            {config.isBloody && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-12 pointer-events-none overflow-visible">
                 <div className="absolute left-[40%] w-1.5 h-1.5 bg-red-700 rounded-full animate-[drip-fall_2s_infinite]"></div>
                 <div className="absolute left-[50%] w-1 h-1 bg-red-600 rounded-full animate-[drip-fall_2.8s_infinite_0.7s]"></div>
                 <div className="absolute left-[60%] w-2 h-2 bg-red-800 rounded-full animate-[drip-fall_3.5s_infinite_1.4s]"></div>
                 <div className="absolute left-[45%] w-1 h-1 bg-red-900 rounded-full animate-[drip-fall_4s_infinite_0.3s]"></div>
              </div>
            )}
          </div>
          <div className={`absolute inset-0 ${config.bg} blur-3xl rounded-full scale-150 opacity-40 group-hover:opacity-60 transition-opacity`}></div>
        </div>

        <div className="space-y-3 mb-10">
          <p className={`text-[10px] uppercase tracking-[0.6em] ${config.accent} font-black drop-shadow-sm`}>
            {config.title}
          </p>
          <h2 className={`text-7xl font-serif italic font-bold tracking-tighter ${config.color} text-glow-red`}>
            {role}
          </h2>
        </div>

        <div className="p-8 bg-black/60 rounded-[2.5rem] border border-white/5 mb-14 shadow-inner">
          <p className="text-zinc-400 text-sm leading-relaxed font-medium italic mb-4">
            "{config.quote}"
          </p>
          <div className="h-px w-12 bg-zinc-800 mx-auto mb-4"></div>
          <p className="text-zinc-500 text-[11px] uppercase tracking-widest font-bold">
            {ROLE_GOALS[role]}
          </p>
        </div>

        <button 
          onClick={onConfirm}
          className={`group relative w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.4em] text-xs transition-all duration-500 hover:scale-[1.05] active:scale-95 border-2 ${config.border} ${config.color} bg-black/60 hover:bg-black overflow-hidden`}
        >
          <span className="relative z-10">Accept Destiny</span>
          <div className={`absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ${config.isBloody ? 'bg-red-950/20' : 'bg-white/5'}`}></div>
        </button>
      </div>
      
      <div className="absolute bottom-10 left-0 right-0 text-center">
        <p className="text-[9px] uppercase tracking-[0.5em] text-zinc-700 animate-pulse font-bold italic">
          Silence is your only companion now.
        </p>
      </div>

      <style>{`
        @keyframes drip-fall {
          0% { 
            transform: translateY(0) scale(0.8); 
            opacity: 0; 
          }
          10% { 
            opacity: 1; 
            transform: translateY(0) scale(1);
          }
          80% { 
            opacity: 0.8; 
            transform: translateY(80px) scale(1.2);
          }
          100% { 
            transform: translateY(120px) scale(0.5); 
            opacity: 0; 
          }
        }
        .blood-soaked {
          background: linear-gradient(180deg, #666 0%, #991b1b 50%, #450a0a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 0 8px rgba(185, 28, 28, 0.9));
          position: relative;
        }
        .blood-soaked::before {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 100%, rgba(220, 38, 38, 0.6), transparent 70%);
          pointer-events: none;
          z-index: -1;
        }
      `}</style>
    </div>
  );
};

export default RoleReveal;
