
import React, { useState, useEffect } from 'react';
import { GameMode, UserProfile } from '../types';

interface BecomeMafiaDialogProps {
  mode: GameMode;
  userProfile: UserProfile;
  onChoice: (becomeMafia: boolean) => void;
  onPurchaseMafia: () => void;
}

const BecomeMafiaDialog: React.FC<BecomeMafiaDialogProps> = ({ mode, userProfile, onChoice, onPurchaseMafia }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [adTimeLeft, setAdTimeLeft] = useState(0);

  const handleBecomeMafia = () => {
    // If we are in Friends Mode and don't have the unlock, trigger the IAP
    if (mode === GameMode.FRIENDS && !userProfile.mafiaFriendsUnlocked) {
      onPurchaseMafia();
      return;
    }

    // If we are in CPU Mode and don't have ad-free, show an ad (or use the unlock if available)
    if (mode === GameMode.CPU && !userProfile.isAdFree) {
      setIsProcessing(true);
      setAdTimeLeft(5);
    } else {
      // If ad-free or already unlocked, just proceed
      onChoice(true);
    }
  };

  useEffect(() => {
    if (adTimeLeft > 0) {
      const timer = setTimeout(() => setAdTimeLeft(adTimeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isProcessing && adTimeLeft === 0 && mode === GameMode.CPU) {
      onChoice(true);
    }
  }, [adTimeLeft, isProcessing, mode, onChoice]);

  if (isProcessing && mode === GameMode.CPU) {
    return (
      <div className="fixed inset-0 z-[150] bg-black flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="max-w-2xl w-full aspect-video bg-zinc-900 rounded-[2rem] border border-red-900/50 overflow-hidden relative shadow-[0_0_100px_rgba(220,38,38,0.2)]">
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 text-center p-8">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center text-3xl shadow-2xl animate-pulse">
              <i className="fa-solid fa-skull text-white"></i>
            </div>
            <h2 className="text-3xl font-serif italic text-white">Transmitting Mafia Briefing...</h2>
            <p className="text-zinc-400 max-w-sm">Learn the ways of the shadow. Your transformation begins shortly.</p>
          </div>
          <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md border border-red-600/20 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
            Uplink secure in {adTimeLeft}s
          </div>
        </div>
      </div>
    );
  }

  const isMafiaUnlocked = (mode === GameMode.CPU && userProfile.isAdFree) || (mode === GameMode.FRIENDS && userProfile.mafiaFriendsUnlocked) || mode === GameMode.ONLINE;

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-700">
      <div className="relative max-w-md w-full bg-zinc-900 border-2 border-red-600/40 p-10 rounded-[3rem] shadow-[0_0_80px_rgba(220,38,38,0.3)] text-center overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 blood-splatter rotate-45"></div>
          <div className="absolute -bottom-10 -left-10 w-64 h-64 blood-splatter -rotate-12"></div>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
             <i className="fa-solid fa-mask text-6xl text-red-600 text-glow-red animate-bounce"></i>
             <h2 className="text-4xl font-serif italic text-white">Become Mafia?</h2>
             <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-black">Seize control of the simulation</p>
          </div>

          <div className="space-y-4">
            {isMafiaUnlocked ? (
               <button 
                onClick={() => onChoice(true)}
                className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black transition-all shadow-xl shadow-red-900/40 uppercase tracking-widest text-sm"
              >
                Launch as Mafia
              </button>
            ) : (
              <button 
                onClick={handleBecomeMafia}
                className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black transition-all shadow-xl shadow-red-900/40 flex flex-col items-center justify-center gap-1 uppercase tracking-widest group"
              >
                <span className="text-sm">
                  {mode === GameMode.CPU ? 'Watch 1 Ad' : 'Unlock Mafia Role in Friends Mode'}
                </span>
                <span className="text-[9px] opacity-60 group-hover:opacity-100 transition-opacity">
                  {mode === GameMode.FRIENDS ? 'One-time Google Play purchase' : 'Guaranteed Mafia Role selection'}
                </span>
              </button>
            )}

            <button 
              onClick={() => onChoice(false)}
              className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-2xl font-bold transition-all uppercase tracking-widest text-[10px] border border-zinc-700"
            >
              Skip • Random Assignment
            </button>
          </div>

          <p className="text-[9px] text-zinc-600 italic uppercase tracking-widest">
            {isMafiaUnlocked ? 'PROTOCOL UNLOCKED • UNLIMITED USE' : (mode === GameMode.FRIENDS ? 'Permanent Google Play Unlock available.' : 'One short ad ensures you rule the city.')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BecomeMafiaDialog;
