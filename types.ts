export enum Role {
  MAFIA = 'Mafia',
  DOCTOR = 'Doctor',
  DETECTIVE = 'Detective',
  CIVILIAN = 'Civilian'
}

export enum Phase {
  LOBBY = 'Lobby',
  SETUP = 'Setup',
  ROLE_REVEAL = 'Role Reveal',
  NIGHT = 'Night',
  DISCUSSION = 'Discussion',
  VOTING = 'Voting',
  DAY = 'Day',
  GAME_OVER = 'Game Over'
}

export enum NightSubPhase {
  MAFIA_TURN = 'Mafia Turn',
  DOCTOR_TURN = 'Doctor Turn',
  DETECTIVE_TURN = 'Detective Turn'
}

export interface Player {
  id: string;
  name: string;
  role: Role;
  isAlive: boolean;
  isCPU: boolean;
  avatar: string;
  isSelf?: boolean;
}

export interface Message {
  id: string;
  senderId: string | 'SYSTEM';
  senderName: string;
  text: string;
  isPrivate?: boolean;
  timestamp: number;
  isSpeech?: boolean;
}

export type MessageFilter = 'All' | 'System' | 'Private' | 'Speech';

export interface MapData {
  id: string;
  name: string;
  price: number;
  adsRequired: number;
  thumbnail: string;
  scariness: 'Low' | 'Medium' | 'High';
}

export interface GameSettings {
  playerCount: number;
  narratorPersonality: 'Mysterious' | 'Aggressive' | 'Cinematic';
  dayTimerSeconds: number;
  selectedMapId?: string;
}

export enum MissionType {
  WIN_GAME = 'WIN_GAME',
  PLAY_GAME = 'PLAY_GAME',
  SURVIVE_NIGHT = 'SURVIVE_NIGHT',
  VOTE_CORRECT = 'VOTE_CORRECT',
  KILL_PLAYER = 'KILL_PLAYER',
  PROTECT_PLAYER = 'PROTECT_PLAYER',
  INVESTIGATE_MAFIA = 'INVESTIGATE_MAFIA'
}

export interface Mission {
  id: string;
  description: string;
  type: MissionType;
  progress: number;
  goal: number;
  reward: number;
  completed: boolean;
}

export interface UserProfile {
  ahBalance: number;
  unlockedAvatars: string[];
  lastDailyClaim?: number;
  missions: Mission[];
  lastMissionRefresh?: number;
  isAdFree?: boolean; // Maps to product 'remove_ads'
  mafiaFriendsUnlocked?: boolean; // Maps to product 'mafia_friends'
  unlockedMaps: string[];
  mapAdProgress: Record<string, number>;
}

export interface GameState {
  players: Player[];
  phase: Phase;
  nightSubPhase?: NightSubPhase;
  dayNumber: number;
  messages: Message[];
  nightActions: {
    mafiaTarget?: string;
    doctorTarget?: string;
    detectiveTarget?: string;
  };
  votes: Record<string, string>; // voterId -> targetId
  winner?: 'Mafia' | 'Civilians';
  settings: GameSettings;
  currentSpeechPlayerIndex?: number;
  revotePlayers?: string[]; // IDs of players tied for revote
  votingTimer?: number;
  nightTimer?: number;
  discussionTimer?: number;
  cpuChatCounts?: Record<string, number>;
}

export enum GameMode {
  FRIENDS = 'Friends',
  ONLINE = 'Online',
  CPU = 'vs CPU'
}

export interface IAPProduct {
  id: string;
  title: string;
  description: string;
  price: string;
}