import React, { useState, useEffect } from 'react';
import { Mission, UserProfile } from '../types';

interface DailyMissionsProps {
  userProfile: UserProfile;
  onClose: () => void;
  onSkipMission: (missionId: string) => void;
}

const DailyMissions: React.FC<DailyMissionsProps> = ({ userProfile, onClose, onSkipMission }) => {
  const [skippingMissionId, setSkippingMissionId] = useState<string | null>(null);
  const [adStage, setAdStage] = useState<1 | 2>(1);
  const [adTimeLeft, setAdTimeLeft] = useState(0);

  const startSkip = (missionId: string) => {
    if (userProfile.isAdFree) {
      onSkipMission(missionId);
      return;
    }
    setSkippingMissionId(missionId);
    setAdStage(1);
    setAdTimeLeft(5);
  };

  useEffect(() => {
    if (skippingMissionId && adTimeLeft > 0) {
      const timer = setTimeout(() => setAdTimeLeft(adTimeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (skippingMissionId && adTimeLeft === 0) {
      if (adStage === 1) {
        setAdStage(2);
        setAdTimeLeft(5);
      } else {
        onSkipMission(skippingMissionId);
        setSkippingMissionId(null);
      }
    }
  }, [skippingMissionId, adTimeLeft, adStage, onSkipMission]);

  if (skippingMissionId) {
    return (
      <div className="fixed inset-0 z-[140] bg-black flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="max-w-2xl w-full aspect-video bg-zinc-900 rounded-[2rem] border border-red-900/50 overflow-hidden relative shadow-[0_0_100px_rgba(220,38,38,0.2)]">
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 text-center p-8">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center text-3xl shadow-2xl animate-pulse">
              <i className="fa-solid fa-forward text-white"></i>
            </div>
            <h2 className="text-3xl font-serif italic text-white">Skipping Mission Protocol</h2>
            <p className="text-zinc-400 max-w-sm">Viewing Ad {adStage} of 2. Objective override in progress.</p>
            <div className="w-full max-w-xs h-1 bg-zinc-800 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-red-600 transition-all duration-1000" 
                 style={{ width: `${((6 - adTimeLeft) / 5) * 100}%` }}
               ></div>
            </div>
          </div>
          <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md border border-red-600/20 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
            Ad ends in {adTimeLeft}s
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="bg-zinc-900 border border-zinc-800 p-6 md:p-10 rounded-[3rem] max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-[0_0_80px_rgba(220,38,38,0.15)]">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-serif text-white italic">Daily Protocol</h2>
            <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 font-black mt-2">Active Objectives</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-all hover:scale-110">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
          {userProfile.missions.map((mission) => (
            <div key={mission.id} className={`group relative p-6 rounded-[2rem] border-2 transition-all duration-300 ${mission.completed ? 'bg-emerald-950/10 border-emerald-900/30' : 'bg-zinc-950/50 border-zinc-800 hover:border-zinc-700'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className={`text-lg font-bold tracking-tight ${mission.completed ? 'text-emerald-500 line-through opacity-60' : 'text-zinc-100'}`}>
                    {mission.description}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 bg-red-950/30 border border-red-900/20 px-2 py-0.5 rounded text-[10px] text-red-400 font-black uppercase">
                      <i className="fa-solid fa-coins"></i> {mission.reward} A.H
                    </div>
                    {mission.completed && (
                      <span className="text-[9px] text-emerald-500 uppercase font-black tracking-widest">Completed</span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-4 flex flex-col items-end gap-2">
                  <span className={`text-2xl font-serif italic ${mission.completed ? 'text-emerald-500' : 'text-zinc-600'}`}>
                    {mission.progress}/{mission.goal}
                  </span>
                  {!mission.completed && (
                    <button 
                      onClick={() => startSkip(mission.id)}
                      className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 border border-red-900/40 text-[9px] text-red-500 hover:text-white rounded-lg transition-all font-black uppercase tracking-widest group-hover:scale-105"
                    >
                      <i className="fa-solid fa-forward-fast mr-1"></i> {userProfile.isAdFree ? 'Skip Instant' : 'Skip (2 Ads)'}
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ease-out ${mission.completed ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.5)]'}`}
                  style={{ width: `${Math.min((mission.progress / mission.goal) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DailyMissions;