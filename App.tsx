
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Player, Role, Phase, NightSubPhase, Message, GameState, GameMode, GameSettings, UserProfile, MissionType, MessageFilter 
} from './types';
import { ROLE_GOALS, AVATARS, SYSTEM_ID, WIN_REWARD, DAILY_REWARD, AVATAR_DATA, generateDailyMissions, MAPS_DATA } from './constants';
import { getCPUDecision, getCPUMessage, getGameNarration } from './services/geminiService';
import { billingService } from './services/billingService';
import { audioService } from './services/audioService';
import GameManager from './components/GameManager';
import PlayerCard from './components/PlayerCard';
import Lobby from './components/Lobby';
import RoleReveal from './components/RoleReveal';
import AHBadge from './components/AHBadge';
import Store from './components/Store';
import DailyMissions from './components/DailyMissions';
import AdSequence from './components/AdSequence';
import BecomeMafiaDialog from './components/BecomeMafiaDialog';

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode | null>(null);
  const [messageFilter, setMessageFilter] = useState<MessageFilter>('All');
  const [showStore, setShowStore] = useState(false);
  const [showMissions, setShowMissions] = useState(false);
  const [ahUpdateAnimate, setAhUpdateAnimate] = useState(false);
  const [adSequenceActive, setAdSequenceActive] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isMuted, setIsMuted] = useState(audioService.getMuteState());
  
  const [pendingGame, setPendingGame] = useState<{settings: GameSettings, userName: string, participants?: {name: string, avatar: string}[]} | null>(null);
  const [showBecomeMafiaChoice, setShowBecomeMafiaChoice] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('mafia_user_profile');
    const initialProfile = saved ? JSON.parse(saved) : {
      ahBalance: 500,
      unlockedAvatars: AVATAR_DATA.filter(a => a.price === 0).map(a => a.url),
      missions: generateDailyMissions(),
      lastMissionRefresh: Date.now(),
      isAdFree: false,
      mafiaFriendsUnlocked: false,
      unlockedMaps: ['map1'],
      mapAdProgress: {}
    };
    return initialProfile;
  });

  const toggleMute = () => {
    const newState = audioService.toggleMute();
    setIsMuted(newState);
  };

  // Billing and Audio initialization
  useEffect(() => {
    const initServices = async () => {
      const initialized = await billingService.initialize();
      if (initialized) {
        const owned = await billingService.restorePurchases();
        setUserProfile(prev => ({
          ...prev,
          isAdFree: owned.includes('remove_ads'),
          mafiaFriendsUnlocked: owned.includes('mafia_friends')
        }));
      }
    };
    initServices();
  }, []);

  useEffect(() => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    if (!userProfile.lastDailyClaim || now - userProfile.lastDailyClaim > oneDay) {
      setUserProfile(prev => ({
        ...prev,
        missions: generateDailyMissions(),
        lastMissionRefresh: now
      }));
    }
  }, [userProfile.lastDailyClaim]);

  useEffect(() => {
    localStorage.setItem('mafia_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  const [gameState, setGameState] = useState<GameState>({
    players: [],
    phase: Phase.LOBBY,
    dayNumber: 0,
    messages: [],
    nightActions: {},
    votes: {},
    settings: {
      playerCount: 8,
      narratorPersonality: 'Mysterious',
      dayTimerSeconds: 90,
      selectedMapId: 'map1'
    }
  });

  const stateRef = useRef(gameState);
  useEffect(() => { stateRef.current = gameState; }, [gameState]);

  // Audio Trigger: Phase Transitions
  useEffect(() => {
    if (gameState.phase === Phase.NIGHT) {
      audioService.play('night');
    }
  }, [gameState.phase, gameState.nightSubPhase]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const triggerAHAnimation = () => {
    setAhUpdateAnimate(true);
    setTimeout(() => setAhUpdateAnimate(false), 2000);
  };

  const handleSkipMission = (missionId: string) => {
    setUserProfile(prev => {
      let reward = 0;
      const updatedMissions = prev.missions.map(m => {
        if (m.id === missionId && !m.completed) {
          reward = m.reward;
          return { ...m, progress: m.goal, completed: true };
        }
        return m;
      });
      if (reward > 0) triggerAHAnimation();
      return { ...prev, ahBalance: prev.ahBalance + reward, missions: updatedMissions };
    });
  };

  const handlePurchase = (avatarUrl: string, price: number) => {
    if (userProfile.ahBalance >= price) {
      setUserProfile(prev => ({
        ...prev,
        ahBalance: userProfile.ahBalance - price,
        unlockedAvatars: [...prev.unlockedAvatars, avatarUrl]
      }));
      triggerAHAnimation();
    }
  };

  const handleIAPurchase = async (productId: string) => {
    const success = await billingService.purchase(productId);
    if (success) {
      setUserProfile(prev => ({
        ...prev,
        isAdFree: productId === 'remove_ads' ? true : prev.isAdFree,
        mafiaFriendsUnlocked: productId === 'mafia_friends' ? true : prev.mafiaFriendsUnlocked
      }));
      if (productId === 'remove_ads') {
        setAdSequenceActive(false);
      }
      alert("Purchase successful! Features permanently unlocked.");
    } else {
      alert("Purchase failed. Please ensure you are connected to Google Play.");
    }
  };

  const addMessage = useCallback((text: string, senderName: string = 'SYSTEM', senderId: string = SYSTEM_ID, isPrivate: boolean = false, isSpeech: boolean = false) => {
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId,
      senderName,
      text,
      isPrivate,
      timestamp: Date.now(),
      isSpeech
    };
    setGameState(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
  }, []);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [gameState.messages]);

  const checkWinConditions = useCallback((players: Player[]) => {
    const alivePlayers = players.filter(p => p.isAlive);
    const mafia = alivePlayers.filter(p => p.role === Role.MAFIA);
    const civilians = alivePlayers.filter(p => p.role !== Role.MAFIA);

    if (alivePlayers.length === 0) {
      addMessage("The city is silent. The simulation has ended.", "System", SYSTEM_ID);
      setGameState(prev => ({ ...prev, phase: Phase.GAME_OVER, winner: undefined }));
      return true;
    }
    if (mafia.length === 0) {
      addMessage("All Mafia threats have been neutralized. The Citizens win!", "System", SYSTEM_ID);
      setGameState(prev => ({ ...prev, phase: Phase.GAME_OVER, winner: 'Civilians' }));
      return true;
    }
    if (mafia.length > civilians.length) {
      addMessage("The Mafia has overrun the city. Darkness prevails.", "System", SYSTEM_ID);
      setGameState(prev => ({ ...prev, phase: Phase.GAME_OVER, winner: 'Mafia' }));
      return true;
    }
    return false;
  }, [addMessage]);

  const resolveVotes = useCallback(async () => {
    setGameState(prev => {
      const finalVotes = { ...prev.votes };
      const alivePlayers = prev.players.filter(p => p.isAlive);
      
      alivePlayers.forEach(voter => {
        if (!finalVotes[voter.id]) {
          const others = alivePlayers.filter(p => p.id !== voter.id);
          if (others.length > 0) {
            finalVotes[voter.id] = others[Math.floor(Math.random() * others.length)].id;
          }
        }
      });

      const voteCounts: Record<string, number> = {};
      Object.values(finalVotes).forEach((targetId: any) => {
        voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
      });

      let maxVotes = 0;
      let eliminatedId: string | null = null;
      let tied = false;

      Object.entries(voteCounts).forEach(([id, count]) => {
        if (count > maxVotes) {
          maxVotes = count;
          eliminatedId = id;
          tied = false;
        } else if (count === maxVotes) {
          tied = true;
        }
      });

      let news = "";
      let updatedPlayers = [...prev.players];
      if (eliminatedId && !tied) {
        const p = prev.players.find(pl => pl.id === eliminatedId);
        news = `The tribunal has spoken. ${p?.name} was eliminated. They were ${p?.role}.`;
        updatedPlayers = prev.players.map(pl => pl.id === eliminatedId ? { ...pl, isAlive: false } : pl);
      } else {
        news = "Chaos reigns and votes are divided. No one was eliminated.";
      }

      getGameNarration(news).then(narration => addMessage(narration));

      if (!checkWinConditions(updatedPlayers)) {
        addMessage("Night falls upon the fortress. Mafia, identify your target.");
        return {
          ...prev,
          players: updatedPlayers,
          phase: Phase.NIGHT,
          nightSubPhase: NightSubPhase.MAFIA_TURN,
          nightTimer: 20,
          dayNumber: prev.dayNumber + 1,
          votes: {},
          cpuChatCounts: {}
        };
      } else {
        return { ...prev, players: updatedPlayers, votes: {}, phase: Phase.GAME_OVER };
      }
    });
  }, [checkWinConditions, addMessage]);

  const handleNightTransition = useCallback(() => {
    setGameState(prev => {
      const alivePlayers = prev.players.filter(p => p.isAlive);
      const actions = { ...prev.nightActions };

      if (prev.nightSubPhase === NightSubPhase.MAFIA_TURN && !actions.mafiaTarget) {
        const nonMafia = alivePlayers.filter(p => p.role !== Role.MAFIA);
        if (nonMafia.length > 0) {
          actions.mafiaTarget = nonMafia[Math.floor(Math.random() * nonMafia.length)].id;
        }
      } else if (prev.nightSubPhase === NightSubPhase.DOCTOR_TURN && !actions.doctorTarget) {
        if (alivePlayers.length > 0) {
          actions.doctorTarget = alivePlayers[Math.floor(Math.random() * alivePlayers.length)].id;
        }
      } else if (prev.nightSubPhase === NightSubPhase.DETECTIVE_TURN && !actions.detectiveTarget) {
        const detective = prev.players.find(p => p.role === Role.DETECTIVE);
        const others = alivePlayers.filter(p => p.id !== detective?.id);
        if (others.length > 0) {
          actions.detectiveTarget = others[Math.floor(Math.random() * others.length)].id;
        }
      }

      const aliveRoles = new Set(alivePlayers.map(p => p.role));
      if (prev.nightSubPhase === NightSubPhase.MAFIA_TURN) {
        if (aliveRoles.has(Role.DOCTOR)) return { ...prev, nightSubPhase: NightSubPhase.DOCTOR_TURN, nightTimer: 20, nightActions: actions };
        if (aliveRoles.has(Role.DETECTIVE)) return { ...prev, nightSubPhase: NightSubPhase.DETECTIVE_TURN, nightTimer: 20, nightActions: actions };
      } else if (prev.nightSubPhase === NightSubPhase.DOCTOR_TURN) {
        if (aliveRoles.has(Role.DETECTIVE)) return { ...prev, nightSubPhase: NightSubPhase.DETECTIVE_TURN, nightTimer: 20, nightActions: actions };
      }
      return { ...prev, phase: Phase.DAY, nightSubPhase: undefined, nightTimer: undefined, nightActions: actions };
    });
  }, []);

  const handleNightAction = (targetId: string) => {
    setGameState(prev => {
      const actions = { ...prev.nightActions };
      if (prev.nightSubPhase === NightSubPhase.MAFIA_TURN) actions.mafiaTarget = targetId;
      if (prev.nightSubPhase === NightSubPhase.DOCTOR_TURN) actions.doctorTarget = targetId;
      if (prev.nightSubPhase === NightSubPhase.DETECTIVE_TURN) {
        actions.detectiveTarget = targetId;
        audioService.play('suspect');
      }
      return { ...prev, nightActions: actions };
    });
    handleNightTransition();
  };

  useEffect(() => {
    let interval: any;
    if (gameState.phase === Phase.NIGHT && gameState.nightTimer !== undefined && gameState.nightTimer > 0) {
      interval = setInterval(() => {
        setGameState(prev => ({ ...prev, nightTimer: (prev.nightTimer ?? 20) - 1 }));
      }, 1000);
    } else if (gameState.phase === Phase.NIGHT && gameState.nightTimer === 0) {
      handleNightTransition();
    }

    if (gameState.phase === Phase.DISCUSSION && gameState.discussionTimer !== undefined && gameState.discussionTimer > 0) {
      interval = setInterval(() => {
        setGameState(prev => ({ ...prev, discussionTimer: (prev.discussionTimer ?? 60) - 1 }));
      }, 1000);
    } else if (gameState.phase === Phase.DISCUSSION && gameState.discussionTimer === 0) {
      setGameState(prev => ({ ...prev, phase: Phase.VOTING, votingTimer: 20, discussionTimer: undefined }));
      setIsChatOpen(false); 
    }

    if (gameState.phase === Phase.VOTING && gameState.votingTimer !== undefined && gameState.votingTimer > 0) {
      interval = setInterval(() => {
        setGameState(prev => ({ ...prev, votingTimer: (prev.votingTimer ?? 20) - 1 }));
      }, 1000);
    } else if (gameState.phase === Phase.VOTING && gameState.votingTimer === 0) {
      resolveVotes();
    }

    return () => clearInterval(interval);
  }, [gameState.phase, gameState.nightSubPhase, gameState.nightTimer, gameState.votingTimer, gameState.discussionTimer, handleNightTransition, resolveVotes]);

  useEffect(() => {
    if (gameState.phase === Phase.DISCUSSION) {
      const chatterInterval = setInterval(() => {
        const current = stateRef.current;
        const remainingTime = current.discussionTimer || 0;
        const aliveCPUs = current.players.filter(p => p.isCPU && p.isAlive);
        const messageIndex = Math.floor((60 - remainingTime) / 12);
        
        setGameState(prev => {
          const counts = { ...(prev.cpuChatCounts || {}) };
          aliveCPUs.forEach(cpu => {
            const count = counts[cpu.id] || 0;
            if (count <= messageIndex && count < 5) {
              counts[cpu.id] = count + 1;
              getCPUMessage(cpu, current, current.messages, true).then(text => {
                addMessage(text, cpu.name, cpu.id);
              });
            }
          });
          return { ...prev, cpuChatCounts: counts };
        });
      }, 2000);
      return () => clearInterval(chatterInterval);
    }
  }, [gameState.phase, addMessage]);

  const handleSpeechInput = (text: string) => {
    if (gameState.phase === Phase.DISCUSSION) {
      const self = gameState.players.find(p => p.isSelf);
      if (self && self.isAlive) {
        addMessage(text, self.name, self.id);
      }
    }
  };

  const handlePlayerVote = (targetId: string) => {
    const voter = gameState.players.find(p => p.isSelf);
    if (!voter || !voter.isAlive || gameState.phase !== Phase.VOTING) return;
    
    setGameState(prev => ({
      ...prev,
      votes: { ...prev.votes, [voter.id]: targetId }
    }));
  };

  const handleLobbyStart = (settings: GameSettings, userName: string, participants: {name: string, avatar: string}[] = []) => {
    audioService.initialize(); // Unlock audio context on start
    setPendingGame({ settings, userName, participants });
    setShowBecomeMafiaChoice(true);
  };

  const handleBecomeMafiaChoice = (becomeMafia: boolean) => {
    setShowBecomeMafiaChoice(false);
    if (pendingGame) {
      const { settings, userName, participants = [] } = pendingGame;
      const { playerCount } = settings;
      const players: Player[] = [];
      players.push({
        id: 'me',
        name: userName || 'You',
        role: Role.CIVILIAN,
        isAlive: true,
        isCPU: false,
        avatar: userProfile.unlockedAvatars[0] || AVATARS[0],
        isSelf: true
      });
      participants.forEach((p, i) => {
        players.push({ id: `human-${i}`, name: p.name, role: Role.CIVILIAN, isAlive: true, isCPU: false, avatar: p.avatar });
      });
      while (players.length < playerCount) {
        const idx = players.length;
        players.push({ id: `cpu-${idx}`, name: `Resident ${idx}`, role: Role.CIVILIAN, isAlive: true, isCPU: true, avatar: AVATARS[idx % AVATARS.length] });
      }
      const mafiaCount = Math.max(1, Math.floor(playerCount / 4));
      const pool: Role[] = [];
      for (let i = 0; i < mafiaCount; i++) pool.push(Role.MAFIA);
      pool.push(Role.DOCTOR);
      pool.push(Role.DETECTIVE);
      while (pool.length < playerCount) pool.push(Role.CIVILIAN);
      if (becomeMafia) {
        const me = players.find(p => p.isSelf);
        if (me) {
          me.role = Role.MAFIA;
          const mIdx = pool.indexOf(Role.MAFIA);
          if (mIdx > -1) pool.splice(mIdx, 1);
        }
      }
      const shuffledRoles = [...pool].sort(() => Math.random() - 0.5);
      players.forEach(p => {
        if (becomeMafia && p.isSelf) return;
        const role = shuffledRoles.pop();
        if (role) p.role = role;
      });

      setGameState(prev => ({
        ...prev,
        players,
        phase: Phase.ROLE_REVEAL,
        dayNumber: 1,
        settings,
        messages: [],
        nightActions: {},
        votes: {},
        cpuChatCounts: {}
      }));
      addMessage("The simulation has initialized. Secrets are being woven into the fabric of the city.");
    }
  };

  useEffect(() => {
    if (gameState.phase === Phase.DAY) {
      const resolveNight = async () => {
        const { mafiaTarget, doctorTarget, detectiveTarget } = gameState.nightActions;
        let killedPlayerId = null;
        let news = "The sun rises over the grim city.";
        
        if (mafiaTarget && mafiaTarget !== doctorTarget) {
          killedPlayerId = mafiaTarget;
          const targetPlayer = gameState.players.find(p => p.id === killedPlayerId);
          news += ` ${targetPlayer?.name} was eliminated during the darkness.`;
          audioService.play('kill');
        } else {
          news += " An eerie silence filled the night. No one was harmed.";
          if (mafiaTarget && mafiaTarget === doctorTarget) {
            audioService.play('save');
          }
        }

        const selfPlayer = gameState.players.find(p => p.isSelf);
        if (selfPlayer?.role === Role.DETECTIVE && detectiveTarget && selfPlayer.isAlive) {
          const target = gameState.players.find(p => p.id === detectiveTarget);
          if (target) {
            addMessage(`Intelligence Report: ${target.name} is ${target.role === Role.MAFIA ? 'MAFIA' : 'NOT MAFIA'}.`, 'Detective Unit', SYSTEM_ID, true);
          }
        }

        const narration = await getGameNarration(news);
        addMessage(narration);

        const updatedPlayers = gameState.players.map(p => p.id === killedPlayerId ? { ...p, isAlive: false } : p);
        
        if (!checkWinConditions(updatedPlayers)) {
          setGameState(prev => ({
            ...prev,
            players: updatedPlayers,
            phase: Phase.DISCUSSION,
            discussionTimer: 60,
            nightActions: {},
            cpuChatCounts: {}
          }));
          setIsChatOpen(true); 
        } else {
          setGameState(prev => ({ ...prev, players: updatedPlayers, phase: Phase.GAME_OVER }));
        }
      };
      resolveNight();
    }
  }, [gameState.phase, gameState.nightActions, addMessage, gameState.players, checkWinConditions]);

  const resetGame = () => {
    if (!userProfile.isAdFree) setAdSequenceActive(true);
    else setMode(null);
    setGameState({
      players: [], phase: Phase.LOBBY, dayNumber: 0, messages: [], nightActions: {}, votes: {},
      settings: { playerCount: 8, narratorPersonality: 'Mysterious', dayTimerSeconds: 90, selectedMapId: 'map1' }
    });
    setIsChatOpen(true);
  };

  const currentMap = MAPS_DATA.find(m => m.id === gameState.settings.selectedMapId) || MAPS_DATA[0];
  const currentPlayer = gameState.players.find(p => p.isSelf);

  if (!mode && !adSequenceActive) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden relative" onClick={() => audioService.initialize()}>
        <div className="castle-background"></div>
        <div className="moonlight"></div>
        <div className="dark-vignette"></div>
        <div className="barren-land"></div>
        <div className="castle-fog-bottom"></div>
        <div className="drifting-fog"></div>
        <div className="lightning-flash"></div>
        <div className="ghost-figure"></div>
        <div className="glowing-eyes" style={{ top: '65%', left: '15%' }}></div>
        <div className="glowing-eyes" style={{ top: '45%', right: '12%', animationDelay: '1.5s' }}></div>
        <div className="absolute top-8 left-0 right-0 z-50 px-8 flex justify-between items-start animate-in fade-in slide-in-from-top-4 duration-700">
           <div className="flex flex-col items-start">
              <AHBadge balance={userProfile.ahBalance} animate={ahUpdateAnimate} />
           </div>
           <div className="flex items-center gap-4">
              <button onClick={toggleMute} className="w-12 h-12 rounded-full bg-black/60 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all shadow-xl hover:scale-110">
                <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'} text-xl`}></i>
              </button>
              <button onClick={() => setShowStore(true)} className="w-12 h-12 rounded-full bg-black/60 border border-zinc-800 flex items-center justify-center text-red-600 hover:text-red-400 transition-all shadow-xl hover:scale-110">
                <i className="fa-solid fa-store text-xl"></i>
              </button>
           </div>
        </div>
        {showStore && <Store userProfile={userProfile} onPurchase={handlePurchase} onIAPPurchase={handleIAPurchase} onClose={() => setShowStore(false)} />}
        {showMissions && <DailyMissions userProfile={userProfile} onClose={() => setShowMissions(false)} onSkipMission={handleSkipMission} />}
        <div className="relative z-10 w-full max-w-md bg-black/90 border border-zinc-800/80 p-10 rounded-[4rem] shadow-2xl backdrop-blur-3xl ring-1 ring-white/10">
          <div className="relative mb-8 pt-4 flex flex-col items-center">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[24rem] h-[16rem] blood-splatter opacity-80 pointer-events-none scale-125 rotate-6"></div>
             <div className="text-center relative z-10 space-y-0 leading-none flex flex-col items-center">
               <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 group">
                  <i className="fa-solid fa-magnifying-glass text-[180px] text-red-900 blur-sm animate-pulse"></i>
               </div>
               <span className="text-sm font-black text-zinc-500 uppercase tracking-[0.8em] mb-4">Mafia</span>
               <h1 className="text-[70px] font-bold tracking-tighter text-red-600 uppercase italic animate-in slide-in-from-top-4 duration-1000 leading-[0.8] flex items-center">
                 <span className="relative">M<i className="fa-solid fa-kit-medical absolute -top-5 left-1/2 -translate-x-1/2 text-sm text-red-500 not-italic animate-pulse"></i></span>
                 <span className="relative">A<i className="fa-solid fa-gun absolute -top-5 left-1/2 -translate-x-1/2 text-sm text-zinc-400 not-italic -rotate-12"></i></span>
                 <span>F</span><span>I</span><span>A</span>
               </h1>
               <h1 className="text-[70px] font-bold tracking-tighter text-red-600 uppercase italic animate-in slide-in-from-top-6 duration-1000 leading-[0.8] -mt-2">Wars</h1>
               <div className="flex flex-col items-center mt-6">
                  <h2 className="text-[10px] font-black tracking-[0.4em] text-zinc-400 leading-none uppercase italic">Dark City Chronicles</h2>
               </div>
             </div>
          </div>
          <div className="space-y-4 pt-16 relative z-10">
            <button onClick={() => setMode(GameMode.CPU)} className="group w-full py-6 bg-red-950/40 hover:bg-red-900/40 border border-red-800/40 rounded-2xl transition-all font-bold flex items-center justify-center gap-4 uppercase tracking-widest text-xs text-red-100 ring-1 ring-red-500/20 shadow-lg">
              <i className="fa-solid fa-robot group-hover:animate-bounce"></i> Play vs CPU
            </button>
            <button onClick={() => setMode(GameMode.ONLINE)} className="group w-full py-6 bg-zinc-900/40 hover:bg-zinc-800/60 border border-zinc-700/30 rounded-2xl transition-all font-bold flex items-center justify-center gap-4 uppercase tracking-widest text-xs ring-1 ring-white/5 shadow-inner">
              <i className="fa-solid fa-globe group-hover:text-red-500 transition-colors"></i> Play Online
            </button>
            <button onClick={() => setMode(GameMode.FRIENDS)} className="group w-full py-6 bg-zinc-900/40 hover:bg-zinc-800/60 border border-zinc-700/30 rounded-2xl transition-all font-bold flex items-center justify-center gap-4 uppercase tracking-widest text-xs ring-1 ring-white/5 shadow-inner">
              <i className="fa-solid fa-users group-hover:text-red-500 transition-colors"></i> Play with Friends
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (adSequenceActive) return <AdSequence onComplete={() => setAdSequenceActive(false)} onPurchaseAdFree={() => handleIAPurchase('remove_ads')} />;
  if (showBecomeMafiaChoice && mode) return <BecomeMafiaDialog mode={mode} userProfile={userProfile} onChoice={handleBecomeMafiaChoice} onPurchaseMafia={() => handleIAPurchase('mafia_friends')} />;
  if (gameState.phase === Phase.LOBBY && mode) return <Lobby mode={mode} userProfile={userProfile} onStart={handleLobbyStart} onCancel={() => setMode(null)} onUpdateProfile={setUserProfile} />;

  return (
    <div className="min-h-screen bg-black text-white font-sans relative overflow-hidden flex flex-col">
      <div className="castle-background opacity-40 grayscale pointer-events-none"></div>
      <div className="moonlight opacity-50"></div>
      <div className="dark-vignette"></div>
      <div className="castle-fog-bottom"></div>
      <div className="drifting-fog opacity-40"></div>
      <div className="lightning-flash"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black pointer-events-none"></div>

      {gameState.phase === Phase.ROLE_REVEAL && currentPlayer && (
        <RoleReveal role={currentPlayer.role} onConfirm={() => {
            setGameState(prev => ({ ...prev, phase: Phase.NIGHT, nightSubPhase: NightSubPhase.MAFIA_TURN, nightTimer: 20 }));
            addMessage("Night falls upon the fortress. Mafia, identify your target.");
          }} 
        />
      )}

      <div className="relative z-[50] p-4 flex justify-between items-center border-b border-zinc-800/50 bg-black/60 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={resetGame} className="text-zinc-600 hover:text-white transition-colors">
            <i className="fa-solid fa-house"></i>
          </button>
          <div>
            <h1 className="text-sm font-black uppercase tracking-widest text-red-600">Day {gameState.dayNumber}</h1>
            <p className="text-[10px] text-zinc-500 uppercase font-bold">{currentMap.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleMute} className="text-zinc-500 hover:text-white transition-colors">
            <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'}`}></i>
          </button>
          <AHBadge balance={userProfile.ahBalance} animate={ahUpdateAnimate} />
        </div>
      </div>

      <div className="relative z-[50] max-w-6xl w-full mx-auto p-2 md:p-8 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-8 flex-1 min-h-0 overflow-hidden">
        <div className="h-1/3 lg:h-full lg:col-span-7 overflow-y-auto pr-2 custom-scrollbar space-y-4 shrink-0 lg:shrink">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
            {gameState.players.map(p => (
              <PlayerCard key={p.id} player={p} 
                isTargeted={gameState.phase === Phase.VOTING && gameState.votes[currentPlayer?.id || ''] === p.id} 
                onClick={() => {
                  if (gameState.phase === Phase.VOTING && currentPlayer?.isAlive && p.isAlive && p.id !== currentPlayer.id) handlePlayerVote(p.id);
                }}
              />
            ))}
          </div>
        </div>

        <div className="h-2/3 lg:h-full lg:col-span-5 flex flex-col gap-4 lg:gap-6 flex-1 min-h-0">
          <div className="bg-black/80 border border-zinc-800/80 p-4 lg:p-6 rounded-[1.5rem] lg:rounded-[2.5rem] shadow-xl backdrop-blur-md ring-1 ring-white/5 shrink-0">
             <GameManager gameState={gameState} handleNightAction={handleNightAction} handleSpeech={handleSpeechInput} addMessage={addMessage} handleNightTransition={handleNightTransition} />
          </div>
          
          <div className={`flex-1 flex flex-col transition-all duration-700 bg-black/98 border-2 border-zinc-700 rounded-[1.5rem] lg:rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-xl ${!isChatOpen ? 'opacity-50 h-16 lg:h-32' : 'min-h-[250px]'}`}>
            <div className="p-3 lg:p-4 border-b border-zinc-800 bg-zinc-950 flex justify-between items-center cursor-pointer shrink-0" onClick={() => setIsChatOpen(!isChatOpen)}>
               <span className="text-[11px] lg:text-[13px] font-black uppercase tracking-[0.2em] text-zinc-100">Frequency Buffer {gameState.phase === Phase.DISCUSSION ? `(${gameState.discussionTimer}s)` : ''}</span>
               <i className={`fa-solid ${isChatOpen ? 'fa-chevron-down' : 'fa-chevron-up'} text-xs text-red-600`}></i>
            </div>
            
            {isChatOpen && (
              <div className="flex-1 overflow-y-auto p-3 lg:p-6 space-y-4 lg:space-y-8 custom-scrollbar bg-black min-h-0">
                 {gameState.messages
                   .filter(m => {
                     if (messageFilter === 'All') return true;
                     if (messageFilter === 'System') return m.senderId === SYSTEM_ID;
                     if (messageFilter === 'Speech') return m.isSpeech;
                     return true;
                   })
                   .map(m => (
                   <div key={m.id} className={`animate-in slide-in-from-left-2 duration-300 ${m.senderId === SYSTEM_ID ? 'bg-red-950/40 p-4 lg:p-6 rounded-2xl border-l-4 lg:border-l-8 border-red-700' : 'bg-zinc-900/40 p-3 lg:p-5 rounded-2xl border border-zinc-700/60 shadow-lg'}`}>
                      <div className="flex items-center gap-2 mb-2 lg:mb-3">
                        <span className={`text-[10px] lg:text-[14px] font-black uppercase tracking-widest ${m.senderId === SYSTEM_ID ? 'text-red-500' : 'text-zinc-200'}`}>{m.senderName}</span>
                        {m.isPrivate && <span className="text-[8px] lg:text-[10px] bg-red-900 text-white px-2 lg:py-1 rounded-full uppercase font-black tracking-tighter">Private</span>}
                      </div>
                      <p className={`text-[14px] lg:text-[20px] leading-[1.6] drop-shadow-md font-bold ${m.isSpeech ? 'text-white' : 'text-zinc-50'}`}>{m.text}</p>
                   </div>
                 ))}
                 <div ref={chatEndRef} />
              </div>
            )}
            
            {gameState.phase === Phase.DISCUSSION && isChatOpen && (
              <div className="p-3 lg:p-6 border-t border-zinc-800 bg-black shrink-0">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Intercept frequency..."
                    className="flex-1 bg-zinc-900 border-2 border-zinc-800 p-3 lg:p-5 rounded-xl lg:rounded-2xl focus:border-red-600 transition-all text-white text-sm lg:text-lg font-bold placeholder:text-zinc-600"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const input = e.target as HTMLInputElement;
                        if (input.value.trim()) {
                          handleSpeechInput(input.value.trim());
                          input.value = '';
                        }
                      }
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      const input = (e.currentTarget.previousSibling as HTMLInputElement);
                      if (input.value.trim()) {
                        handleSpeechInput(input.value.trim());
                        input.value = '';
                      }
                    }}
                    className="bg-red-700 hover:bg-red-800 text-white px-4 lg:px-6 rounded-xl lg:rounded-2xl transition-all active:scale-95 flex items-center justify-center lg:hidden"
                  >
                    <i className="fa-solid fa-paper-plane"></i>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {gameState.phase === Phase.GAME_OVER && (
        <div className="fixed inset-0 z-[150] bg-black/98 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-1000">
           <div className="dark-vignette"></div>
           <div className="text-center space-y-8 max-w-md relative z-10">
              <div className="w-24 h-24 mx-auto bg-black border-4 border-red-700 rounded-full flex items-center justify-center text-4xl text-red-700 shadow-[0_0_60px_rgba(220,38,38,0.6)]">
                 <i className={`fa-solid ${gameState.winner === 'Mafia' ? 'fa-skull' : 'fa-dove'}`}></i>
              </div>
              <h2 className="text-6xl font-serif italic text-white font-bold">{gameState.winner ? `${gameState.winner} Win` : 'Game Over'}</h2>
              <button onClick={resetGame} className="w-full py-5 bg-red-700 hover:bg-red-800 text-white rounded-2xl font-black uppercase tracking-widest transition-all">Return to Menu</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
