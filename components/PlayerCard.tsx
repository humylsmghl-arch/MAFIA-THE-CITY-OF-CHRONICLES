
import React from 'react';
import { Player } from '../types';

interface PlayerCardProps {
  player: Player;
  isTargeted?: boolean;
  onClick?: () => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, isTargeted, onClick }) => {
  return (
    <div 
      onClick={player.isAlive ? onClick : undefined}
      className={`relative group p-4 rounded-[1.5rem] border-2 transition-all duration-500 flex items-center gap-5 ${
        !player.isAlive 
          ? 'bg-zinc-950/70 border-zinc-900 grayscale-[0.8]' 
          : isTargeted 
            ? 'bg-red-950/40 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.3)] ring-2 ring-red-600/20' 
            : 'bg-zinc-900/40 border-zinc-800/50 hover:bg-zinc-800/80 hover:border-zinc-700 cursor-pointer shadow-lg'
      }`}
    >
      {/* Avatar Container */}
      <div className="relative flex-shrink-0">
        <div className={`relative w-16 h-16 rounded-full overflow-hidden border-2 transition-transform duration-500 group-hover:scale-110 ${
          !player.isAlive ? 'border-zinc-800' : 'border-zinc-600'
        }`}>
          <img 
            src={player.avatar} 
            alt={player.name} 
            className="w-full h-full object-cover"
          />
          
          {/* Status Overlays */}
          {!player.isAlive && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-[1px]">
              <i className="fa-solid fa-skull text-red-700 text-2xl animate-pulse"></i>
            </div>
          )}
        </div>

        {/* Alive Pulse Effect */}
        {player.isAlive && (
          <div className="absolute -inset-1 rounded-full border border-red-500/0 group-hover:border-red-500/30 group-hover:scale-110 transition-all duration-700 pointer-events-none"></div>
        )}

        {/* Role Badge for Self */}
        {player.isSelf && player.isAlive && (
          <div className="absolute -bottom-1 -right-1 bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center border-2 border-zinc-900 shadow-lg z-10">
            <i className="fa-solid fa-user-shield text-[10px]"></i>
          </div>
        )}
      </div>
      
      {/* Player Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className={`font-bold text-lg truncate tracking-tight transition-colors ${
            !player.isAlive ? 'text-zinc-600 italic line-through' : 'text-zinc-100 group-hover:text-white'
          }`}>
            {player.name}
          </h3>
          {player.isCPU && player.isAlive && (
            <span className="text-[7px] border border-zinc-700 text-zinc-500 px-1 rounded font-black tracking-tighter uppercase">AI</span>
          )}
        </div>
        
        <div className="flex items-center gap-1.5">
           <span className={`w-1.5 h-1.5 rounded-full ${player.isAlive ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-zinc-800'}`}></span>
           <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-black">
            {player.isAlive ? (player.isCPU ? 'Resident' : 'Participant') : `Eliminated`}
           </p>
        </div>
        
        {!player.isAlive && (
          <p className="text-[8px] text-red-900 font-bold uppercase tracking-widest mt-1">
            Revealed: {player.role}
          </p>
        )}
      </div>

      {/* Interactive Icons */}
      <div className="flex-shrink-0 flex items-center gap-2">
        {player.isAlive && (
           <i className={`fa-solid fa-fingerprint text-lg transition-all duration-500 ${isTargeted ? 'text-red-500 scale-125' : 'text-zinc-800 group-hover:text-zinc-600'}`}></i>
        )}
      </div>

      {/* Targeted Indicator (Voting) */}
      {isTargeted && (
        <div className="absolute -top-3 -left-3 bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-xl shadow-red-900/50 border-2 border-zinc-950 z-20 animate-bounce">
          <i className="fa-solid fa-crosshairs text-sm"></i>
        </div>
      )}

      <style>{`
        @keyframes target-pulse {
          0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
        .targeted-glow {
          animation: target-pulse 2s infinite;
        }
      `}</style>
    </div>
  );
};

export default PlayerCard;
