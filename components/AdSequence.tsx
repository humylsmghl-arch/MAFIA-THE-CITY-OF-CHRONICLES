import React, { useState, useEffect } from 'react';

interface AdSequenceProps {
  onComplete: () => void;
  onPurchaseAdFree: () => void;
}

const AdSequence: React.FC<AdSequenceProps> = ({ onComplete, onPurchaseAdFree }) => {
  const [stage, setStage] = useState<'ad' | 'upsell'>('ad');
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      if (stage === 'ad') {
        setStage('upsell');
        setTimeLeft(5);
      } else {
        onComplete();
      }
    }
  }, [timeLeft, stage, onComplete]);

  if (stage === 'ad') {
    return (
      <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="max-w-4xl w-full aspect-video bg-zinc-900 rounded-[2rem] border border-zinc-800 overflow-hidden relative shadow-[0_0_100px_rgba(255,0,0,0.1)]">
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 text-center p-8">
            <div className="w-24 h-24 bg-red-600 rounded-3xl flex items-center justify-center text-4xl shadow-2xl animate-bounce">
              <i className="fa-solid fa-play text-white"></i>
            </div>
            <h2 className="text-3xl font-serif italic text-white">Coming Soon: Mafia II - Vendetta</h2>
            <p className="text-zinc-400 max-w-md">Experience the next chapter of the dark city. More roles, bigger maps, and deadlier AI.</p>
            <div className="px-8 py-3 bg-white text-black font-black rounded-full text-xs uppercase tracking-widest cursor-pointer hover:scale-110 transition-transform">
              Pre-Register Now
            </div>
          </div>
          <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
            Ad ends in {timeLeft}s
          </div>
        </div>
        <p className="mt-8 text-zinc-600 text-[10px] uppercase tracking-[0.5em] animate-pulse">Sponsored Broadcast</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-zinc-950 flex items-center justify-center p-6 animate-in zoom-in-95 duration-500">
      <div className="relative max-w-2xl w-full bg-[url('https://images.unsplash.com/photo-1519074063912-ad2fe3f5190a?q=80&w=1200')] bg-cover bg-center rounded-[3rem] border-2 border-red-600 shadow-[0_0_80px_rgba(220,38,38,0.5)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-red-950/30"></div>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute -top-20 -right-20 w-64 h-64 blood-splatter opacity-30 rotate-45"></div>
        <div className="absolute -bottom-10 -left-10 w-48 h-48 blood-splatter opacity-20"></div>

        <div className="relative z-10 p-12 text-center flex flex-col items-center">
          <div className="mb-6 w-20 h-20 bg-red-600 rounded-full flex items-center justify-center text-3xl text-white shadow-[0_0_30px_rgba(220,38,38,0.6)] animate-pulse">
            <i className="fa-solid fa-ban"></i>
          </div>
          <h2 className="text-4xl font-serif text-white italic mb-4 text-glow-red">Tired of watching ads?</h2>
          <p className="text-zinc-300 text-lg mb-8 max-w-md">
            Buy the <span className="text-red-500 font-bold">Ad-Free Pack</span> for a one-time purchase and never see ads again!
          </p>
          <div className="flex flex-col gap-4 w-full max-w-xs">
            <button onClick={onPurchaseAdFree} className="w-full py-5 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all uppercase tracking-[0.2em] text-xs shadow-xl shadow-red-900/40 active:scale-95">
              Unlock Ad-Free Pack
            </button>
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest mt-2 font-black cursor-pointer hover:text-white" onClick={onComplete}>
              Continue to Menu ({timeLeft}s)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdSequence;