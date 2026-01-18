
import React, { useState, useEffect, useRef } from 'react';
import { GameMode, GameSettings, UserProfile } from '../types';
import { AVATARS, MAPS_DATA } from '../constants';
import MapSelection from './MapSelection';

interface LobbyProps {
  mode: GameMode;
  userProfile: UserProfile;
  onStart: (settings: GameSettings, userName: string, humanParticipants?: {name: string, avatar: string}[]) => void;
  onCancel: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

type LobbySubMode = 'selection' | 'create' | 'join' | 'waiting';

const Lobby: React.FC<LobbyProps> = ({ mode, userProfile, onStart, onCancel, onUpdateProfile }) => {
  const [subMode, setSubMode] = useState<LobbySubMode>(mode === GameMode.FRIENDS ? 'selection' : 'create');
  const [userName, setUserName] = useState('');
  const [playerCount, setPlayerCount] = useState(8);
  const [personality, setPersonality] = useState<GameSettings['narratorPersonality']>('Mysterious');
  const [lobbyCode, setLobbyCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [humanParticipants, setHumanParticipants] = useState<{name: string, avatar: string}[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const [selectedMapId, setSelectedMapId] = useState('map1');
  const [showMapSelection, setShowMapSelection] = useState(false);
  
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (subMode === 'create' && !lobbyCode) {
      setLobbyCode(Math.random().toString(36).substring(2, 8).toUpperCase());
    }
  }, [subMode, lobbyCode]);

  useEffect(() => {
    const activeCode = subMode === 'create' ? lobbyCode : inputCode;
    if (activeCode && activeCode.length === 6) {
      channelRef.current = new BroadcastChannel(`mafia-room-${activeCode}`);
      
      channelRef.current.onmessage = (event) => {
        const { type, payload } = event.data;

        if (type === 'PING_HOST' && subMode === 'create') {
          channelRef.current?.postMessage({
            type: 'HOST_RESPONSE',
            payload: { playerCount, personality, players: humanParticipants, selectedMapId }
          });
        }

        if (type === 'HOST_RESPONSE' && subMode === 'join') {
          setIsConnecting(false);
          setPlayerCount(payload.playerCount);
          setPersonality(payload.personality);
          setHumanParticipants(payload.players);
          setSelectedMapId(payload.selectedMapId || 'map1');
          setSubMode('waiting');
          channelRef.current?.postMessage({
            type: 'PLAYER_JOINED',
            payload: { name: userName || 'Infiltrator', avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)] }
          });
        }

        if (type === 'PLAYER_JOINED' && subMode === 'create') {
          setHumanParticipants(prev => [...prev, payload]);
        }
        
        if (type === 'GAME_START' && subMode === 'waiting') {
           onStart({ playerCount, narratorPersonality: personality, dayTimerSeconds: 90, selectedMapId: payload.selectedMapId }, userName, payload.participants);
        }
      };
    }
    return () => channelRef.current?.close();
  }, [lobbyCode, inputCode, subMode, playerCount, personality, humanParticipants, userName, selectedMapId]);

  const handleJoinSubmit = () => {
    if (inputCode.length === 6) {
      setIsConnecting(true);
      setConnectionError('');
      channelRef.current?.postMessage({ type: 'PING_HOST' });
      setTimeout(() => {
        if (isConnecting) {
          setIsConnecting(false);
          setConnectionError('Room not found or host unavailable.');
        }
      }, 2000);
    }
  };

  const handleStart = () => {
    if (subMode === 'create') {
      if (mode === GameMode.FRIENDS && humanParticipants.length < playerCount - 1) {
        setConnectionError(`Awaiting ${playerCount - 1 - humanParticipants.length} more humans...`);
        return;
      }
      channelRef.current?.postMessage({ 
        type: 'GAME_START', 
        payload: { participants: humanParticipants, selectedMapId } 
      });
    }
    onStart({ playerCount, narratorPersonality: personality, dayTimerSeconds: 90, selectedMapId }, userName, humanParticipants);
  };

  const handleUnlockWithAH = (mapId: string, price: number) => {
    onUpdateProfile({
      ...userProfile,
      ahBalance: userProfile.ahBalance - price,
      unlockedMaps: [...userProfile.unlockedMaps, mapId]
    });
  };

  const handleUnlockWithAd = (mapId: string) => {
    const map = MAPS_DATA.find(m => m.id === mapId);
    if (!map) return;
    const currentProgress = (userProfile.mapAdProgress[mapId] || 0) + 1;
    
    if (currentProgress >= map.adsRequired) {
      onUpdateProfile({
        ...userProfile,
        unlockedMaps: [...userProfile.unlockedMaps, mapId],
        mapAdProgress: { ...userProfile.mapAdProgress, [mapId]: currentProgress }
      });
    } else {
      onUpdateProfile({
        ...userProfile,
        mapAdProgress: { ...userProfile.mapAdProgress, [mapId]: currentProgress }
      });
    }
  };

  const currentMap = MAPS_DATA.find(m => m.id === selectedMapId) || MAPS_DATA[0];

  if (mode === GameMode.FRIENDS && subMode === 'selection') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950">
        <div className="w-full max-w-2xl space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="text-center space-y-4">
            <h2 className="text-5xl font-serif text-white italic tracking-tighter">Friends Only</h2>
            <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">HUMAN CONNECTIONS • NO BOTS ALLOWED</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <button 
              onClick={() => setSubMode('create')}
              className="group relative p-10 bg-zinc-900 border-2 border-zinc-800 rounded-[2rem] hover:border-red-600 transition-all text-left overflow-hidden shadow-2xl"
            >
              <h3 className="text-2xl font-serif text-white mb-2">Create Room</h3>
              <p className="text-sm text-zinc-500 mb-8 leading-relaxed">Establish a new server. You need at least 6 real players.</p>
              <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-widest">
                Initialize <i className="fa-solid fa-arrow-right"></i>
              </div>
            </button>

            <button 
              onClick={() => setSubMode('join')}
              className="group relative p-10 bg-zinc-900 border-2 border-zinc-800 rounded-[2rem] hover:border-zinc-500 transition-all text-left overflow-hidden shadow-2xl"
            >
              <h3 className="text-2xl font-serif text-white mb-2">Join Room</h3>
              <p className="text-sm text-zinc-500 mb-8 leading-relaxed">Enter an invite code to join your friends. No CPU logic enabled.</p>
              <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold uppercase tracking-widest">
                Enter Securely <i className="fa-solid fa-arrow-right"></i>
              </div>
            </button>
          </div>
          
          <button onClick={onCancel} className="block mx-auto text-zinc-600 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest px-6 py-2 border border-zinc-800 rounded-full">
            Back to main
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950 relative overflow-hidden">
      {showMapSelection && (
        <MapSelection 
          userProfile={userProfile}
          selectedMapId={selectedMapId}
          onSelect={(id) => { setSelectedMapId(id); setShowMapSelection(false); }}
          onUnlockWithAH={handleUnlockWithAH}
          onUnlockWithAd={handleUnlockWithAd}
          onClose={() => setShowMapSelection(false)}
        />
      )}

      <div className="relative z-10 w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden">
        <div className="p-10 flex-1 border-r border-zinc-800 bg-zinc-900/50 backdrop-blur-md overflow-y-auto max-h-[85vh] md:max-h-none custom-scrollbar">
          {/* Changed onClick to onCancel to go back to main menu per user request */}
          <button onClick={onCancel} className="text-zinc-500 hover:text-white mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors">
            <i className="fa-solid fa-chevron-left"></i> Connection Type
          </button>
          
          <h2 className="text-4xl font-serif text-white mb-8">
            {subMode === 'create' ? 'Room Setup' : subMode === 'waiting' ? 'Ready' : 'Infiltrate'}
          </h2>

          <div className="space-y-8">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3">Codename</label>
              <input 
                type="text" 
                placeholder="EX: DARK_AGENT..."
                className="w-full bg-zinc-950 border border-zinc-800 p-5 rounded-2xl focus:border-red-600 transition-all text-white"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>

            {subMode === 'create' && (
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Player Count</label>
                    <span className="text-xs text-red-500 font-bold">{playerCount} {mode === GameMode.FRIENDS ? 'Humans' : 'Entities'}</span>
                  </div>
                  <input 
                    type="range" min="6" max="12" step="1"
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                    value={playerCount}
                    onChange={(e) => setPlayerCount(parseInt(e.target.value))}
                  />
                </div>

                {/* Map Selector Entry (Fixed to HUMFAN Castle with Bloody Effect) */}
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3">Domain Selection</label>
                  <div 
                    className="relative h-40 w-full rounded-2xl overflow-hidden border-2 border-zinc-800 shadow-lg cursor-default group"
                  >
                    <img src={currentMap.thumbnail} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="map" />
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-center">
                        <p className="font-serif italic text-4xl font-bold tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,1)] text-[#b91c1c] [text-shadow:_0_0_15px_rgba(185,28,28,0.7)] animate-pulse">
                          {currentMap.name}
                        </p>
                        <p className="text-[8px] text-zinc-500 uppercase tracking-[0.4em] font-black mt-2">Map choice restricted</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {subMode === 'join' && (
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3">Invite Code</label>
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="------"
                  className="w-full bg-zinc-950 border border-zinc-800 p-5 rounded-2xl text-white text-center font-mono tracking-[0.5em] text-3xl uppercase"
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value.toUpperCase());
                    setConnectionError('');
                  }}
                />
                {connectionError && <p className="text-[10px] text-red-500 mt-2 text-center uppercase font-bold">{connectionError}</p>}
              </div>
            )}

            {subMode === 'waiting' && (
              <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-3xl text-center space-y-4">
                <div className="h-10 w-10 border-2 border-red-600/20 border-t-red-600 rounded-full animate-spin mx-auto"></div>
                <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">Waiting for host to launch match in {currentMap.name}...</p>
              </div>
            )}

            {(subMode === 'create' || subMode === 'join') && (
              <button 
                onClick={subMode === 'create' ? handleStart : handleJoinSubmit}
                disabled={!userName || (subMode === 'join' && inputCode.length < 6) || isConnecting}
                className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold transition-all shadow-xl shadow-red-900/20 disabled:opacity-30 uppercase tracking-[0.2em] text-xs"
              >
                {isConnecting ? 'Establishing Uplink...' : (subMode === 'create' ? 'Launch Match' : 'Connect Node')}
              </button>
            )}
            {connectionError && subMode === 'create' && <p className="text-[10px] text-red-500 text-center uppercase font-bold">{connectionError}</p>}
          </div>
        </div>

        <div className="w-full md:w-80 bg-zinc-950 p-10 flex flex-col border-l border-zinc-800/50">
           <div className="flex-1 space-y-10">
              {mode !== GameMode.CPU && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4">Frequency Code</label>
                  <div className="bg-black border border-zinc-800 p-3 rounded-xl text-center font-mono text-red-500 text-2xl tracking-[0.3em] font-bold">
                    {lobbyCode || inputCode || '------'}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4">Uplink Status</label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-red-900/10 rounded-xl border border-red-900/30">
                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-[8px] font-black">YOU</div>
                    <span className="text-xs font-bold text-white truncate">{userName || 'Unknown'}</span>
                  </div>
                  {humanParticipants.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-zinc-900 rounded-xl border border-zinc-800 animate-in fade-in slide-in-from-right-4">
                      <img src={p.avatar} className="w-8 h-8 rounded-full" alt="avatar" />
                      <span className="text-xs text-zinc-400 font-medium truncate">{p.name}</span>
                    </div>
                  ))}
                  {mode === GameMode.FRIENDS && humanParticipants.length < playerCount - 1 && (
                    <p className="text-[10px] text-zinc-600 italic text-center py-4">Required: {playerCount - 1 - humanParticipants.length} more humans</p>
                  )}
                </div>
              </div>
            </div>
            {mode === GameMode.CPU && (
              <div className="flex flex-col items-center justify-center text-center space-y-6 pt-6 mt-6 border-t border-zinc-800/50">
                <i className="fa-solid fa-brain text-red-600 text-4xl animate-pulse"></i>
                <p className="text-[10px] text-zinc-500 uppercase tracking-tighter font-bold">Neural core ready. Map selected: {currentMap.name}. Dread Level: {currentMap.scariness}.</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Lobby;
