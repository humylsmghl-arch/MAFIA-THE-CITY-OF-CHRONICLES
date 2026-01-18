
import React, { useState } from 'react';
import { MAPS_DATA } from '../constants';
import { UserProfile, MapData } from '../types';
import AHBadge from './AHBadge';

interface MapSelectionProps {
  userProfile: UserProfile;
  selectedMapId?: string;
  onSelect: (mapId: string) => void;
  onUnlockWithAH: (mapId: string, price: number) => void;
  onUnlockWithAd: (mapId: string) => void;
  onClose: () => void;
}

const MapSelection: React.FC<MapSelectionProps> = ({ 
  userProfile, selectedMapId, onSelect, onUnlockWithAH, onUnlockWithAd, onClose 
}) => {
  const [adWatchingId, setAdWatchingId] = useState<string | null>(null);
  const [hoveredMapId, setHoveredMapId] = useState<string | null>(null);
  const [previewMapId, setPreviewMapId] = useState<string | null>(null);

  const handleWatchAd = (e: React.MouseEvent, mapId: string) => {
    e.stopPropagation();
    setAdWatchingId(mapId);
    setTimeout(() => {
      onUnlockWithAd(mapId);
      setAdWatchingId(null);
    }, 2500);
  };

  const handleAHUnlock = (e: React.MouseEvent, mapId: string, price: number) => {
    e.stopPropagation();
    onUnlockWithAH(mapId, price);
  };

  const handleMapClick = (mapId: string, isUnlocked: boolean) => {
    if (isUnlocked) {
      onSelect(mapId);
    } else {
      setPreviewMapId(mapId);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/98 backdrop-blur-3xl animate-in fade-in duration-700">
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[4rem] max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col shadow-[0_0_120px_rgba(220,38,38,0.25)] relative">
        
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="space-y-2">
            <h2 className="text-5xl font-serif text-white italic tracking-tighter">Choose Your Domain</h2>
            <p className="text-[11px] uppercase tracking-[0.6em] text-zinc-500 font-black">Choose a map to host the simulation</p>
          </div>
          <div className="flex items-center gap-6">
            <AHBadge balance={userProfile.ahBalance} className="scale-125" />
            <button 
              onClick={onClose} 
              className="w-14 h-14 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-all hover:scale-110 active:scale-95 shadow-xl"
            >
              <i className="fa-solid fa-xmark text-2xl"></i>
            </button>
          </div>
        </div>

        {/* Maps Grid */}
        <div className="flex-1 overflow-y-auto pr-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 custom-scrollbar pb-10">
          {MAPS_DATA.map((map) => {
            const isUnlocked = userProfile.unlockedMaps.includes(map.id);
            const isSelected = selectedMapId === map.id;
            const canAfford = userProfile.ahBalance >= map.price;
            const adProgress = userProfile.mapAdProgress[map.id] || 0;
            const isHovered = hoveredMapId === map.id;

            return (
              <div 
                key={map.id} 
                onMouseEnter={() => setHoveredMapId(map.id)}
                onMouseLeave={() => setHoveredMapId(null)}
                onClick={() => handleMapClick(map.id, isUnlocked)}
                className={`group relative rounded-[2rem] border-2 transition-all duration-500 overflow-hidden flex flex-col transform cursor-pointer ${
                  isSelected ? 'border-red-600 ring-4 ring-red-600/10 shadow-[0_0_40px_rgba(220,38,38,0.3)] scale-[1.02]' : 
                  isUnlocked ? 'border-zinc-800 hover:border-zinc-500 bg-zinc-950/40' : 'border-zinc-900 bg-zinc-950/90'
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={map.thumbnail} 
                    alt={map.name} 
                    className={`w-full h-full object-cover transition-all duration-1000 ${isHovered ? 'scale-110' : 'scale-100'} ${!isUnlocked ? 'grayscale brightness-50 contrast-125' : 'brightness-90 group-hover:brightness-100'}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  
                  {/* Lock Badge */}
                  {!isUnlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] group-hover:bg-black/20 transition-all">
                      <div className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center bg-black/60 shadow-2xl transition-transform group-hover:scale-110">
                        <i className="fa-solid fa-lock text-white/50 text-xl"></i>
                      </div>
                    </div>
                  )}

                  {/* Level / Scariness Badge */}
                  <div className="absolute top-4 left-4">
                    <span className={`text-[8px] uppercase font-black px-2.5 py-1 rounded-full tracking-widest backdrop-blur-md border ${
                      map.scariness === 'High' ? 'bg-red-600/30 text-red-400 border-red-600/50' : 
                      map.scariness === 'Medium' ? 'bg-orange-600/30 text-orange-400 border-orange-600/50' : 'bg-zinc-800/60 text-zinc-400 border-zinc-700/50'
                    }`}>
                      {map.scariness} Dread
                    </span>
                  </div>

                  {/* Selected Tick */}
                  {isSelected && (
                    <div className="absolute top-4 right-4 animate-in zoom-in duration-300">
                      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white border-2 border-white shadow-lg">
                        <i className="fa-solid fa-check text-xs"></i>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between bg-zinc-900/50 backdrop-blur-xl">
                  <div className="mb-4">
                    <h3 className={`text-lg font-serif italic mb-1 transition-colors ${isUnlocked ? 'text-white' : 'text-zinc-500'}`}>{map.name}</h3>
                    <div className="flex items-center gap-2">
                       <span className={`w-1 h-1 rounded-full ${isUnlocked ? 'bg-emerald-500 animate-pulse shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-zinc-800'}`}></span>
                       <p className="text-[8px] text-zinc-600 uppercase font-black tracking-widest">{isUnlocked ? 'UNLOCKED' : 'RESTRICTED'}</p>
                    </div>
                  </div>

                  {/* Action Row */}
                  <div className="space-y-3">
                    {isUnlocked ? (
                      <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-black text-center py-2">
                        {isSelected ? 'Active Domain' : 'Selectable'}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={(e) => handleAHUnlock(e, map.id, map.price)}
                          disabled={!canAfford}
                          className={`w-full py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                            canAfford ? 'bg-white text-black hover:scale-[1.02]' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-zinc-700'
                          }`}
                        >
                          <i className="fa-solid fa-coins mr-1.5"></i> {map.price.toLocaleString()} A.H
                        </button>
                        <button 
                          onClick={(e) => handleWatchAd(e, map.id)}
                          disabled={adWatchingId !== null}
                          className="w-full py-2.5 bg-red-900/10 hover:bg-red-900/20 border border-red-900/30 text-red-400 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all relative overflow-hidden active:scale-95"
                        >
                          {adWatchingId === map.id ? (
                            <span className="flex items-center justify-center gap-2">
                              <i className="fa-solid fa-circle-notch animate-spin"></i> TRANSMITTING...
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              <i className="fa-solid fa-video"></i> {adProgress}/{map.adsRequired} ADS UNLOCK
                            </span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Large Thumbnail Preview Modal (When clicking locked map) */}
      {previewMapId && (
        <div 
          className="fixed inset-0 z-[140] flex items-center justify-center p-8 bg-black/90 backdrop-blur-xl animate-in fade-in zoom-in duration-300"
          onClick={() => setPreviewMapId(null)}
        >
          <div className="max-w-4xl w-full flex flex-col items-center">
             <div className="relative w-full aspect-video rounded-[3rem] overflow-hidden border-4 border-zinc-800 shadow-2xl mb-8">
               <img 
                 src={MAPS_DATA.find(m => m.id === previewMapId)?.thumbnail} 
                 className="w-full h-full object-cover" 
                 alt="preview" 
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
               <div className="absolute bottom-10 left-10">
                 <h3 className="text-5xl font-serif text-white italic mb-2">
                   {MAPS_DATA.find(m => m.id === previewMapId)?.name}
                 </h3>
                 <p className="text-zinc-400 uppercase tracking-[0.4em] text-[10px] font-black">
                   Restricted Territory • Unlock to Host Simulations Here
                 </p>
               </div>
             </div>
             <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">Tap anywhere to return to grid</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapSelection;
