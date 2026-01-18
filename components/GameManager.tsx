
import React from 'react';
import { GameState, Phase, NightSubPhase, Role } from '../types';

interface GameManagerProps {
  gameState: GameState;
  handleNightAction: (targetId: string) => void;
  handleSpeech: (text: string) => void;
  addMessage: (text: string, senderName?: string, senderId?: string) => void;
  handleNightTransition: () => void;
}

const GameManager: React.FC<GameManagerProps> = ({ 
  gameState, handleNightAction, handleSpeech, addMessage, handleNightTransition 
}) => {
  const currentPlayer = gameState.players.find(p => p.isSelf);

  if (gameState.phase === Phase.ROLE_REVEAL) {
    return null;
  }

  if (!currentPlayer) {
    return (
      <div className="text-center py-6">
        <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-bold animate-pulse">Initializing simulation...</p>
      </div>
    );
  }

  if (gameState.phase === Phase.NIGHT && !currentPlayer.isAlive) {
    return (
      <div className="text-center p-4">
        <p className="text-zinc-500 italic text-sm">You are watching from the afterlife...</p>
      </div>
    );
  }

  if (gameState.phase === Phase.NIGHT && currentPlayer.isAlive) {
    const isOurTurn = 
      (gameState.nightSubPhase === NightSubPhase.MAFIA_TURN && currentPlayer.role === Role.MAFIA) ||
      (gameState.nightSubPhase === NightSubPhase.DOCTOR_TURN && currentPlayer.role === Role.DOCTOR) ||
      (gameState.nightSubPhase === NightSubPhase.DETECTIVE_TURN && currentPlayer.role === Role.DETECTIVE);

    if (isOurTurn) {
      const targets = gameState.players.filter(p => p.isAlive && p.id !== currentPlayer.id);
      const currentTargetId = 
        gameState.nightSubPhase === NightSubPhase.MAFIA_TURN ? gameState.nightActions.mafiaTarget :
        gameState.nightSubPhase === NightSubPhase.DOCTOR_TURN ? gameState.nightActions.doctorTarget :
        gameState.nightActions.detectiveTarget;

      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-red-500 font-serif text-lg">
              {gameState.nightSubPhase === NightSubPhase.MAFIA_TURN ? "Mark a victim..." : 
               gameState.nightSubPhase === NightSubPhase.DOCTOR_TURN ? "Protect someone..." : 
               "Expose someone..."}
            </h3>
            <span className={`px-4 py-2 rounded-2xl text-lg font-black uppercase tracking-widest ${gameState.nightTimer !== undefined && gameState.nightTimer <= 5 ? 'bg-red-600 text-white animate-pulse shadow-[0_0_30px_rgba(220,38,38,1)]' : 'bg-zinc-800 text-zinc-200 border border-zinc-700'} transition-all`}>
              <i className="fa-solid fa-clock mr-2"></i> {gameState.nightTimer}s
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {targets.map(p => (
              <button 
                key={p.id}
                onClick={() => handleNightAction(p.id)}
                className={`py-2.5 px-3 border rounded-lg text-xs transition-all flex items-center justify-between ${
                  currentTargetId === p.id 
                  ? 'bg-red-600 border-red-500 text-white shadow-lg' 
                  : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100'
                }`}
              >
                <span>{p.name}</span>
                <i className={`fa-solid ${currentTargetId === p.id ? 'fa-check-circle' : 'fa-crosshairs opacity-30'}`}></i>
              </button>
            ))}
            {gameState.nightSubPhase === NightSubPhase.DOCTOR_TURN && (
               <button 
                onClick={() => handleNightAction(currentPlayer.id)}
                className={`py-2.5 px-3 border rounded-lg text-xs transition-all ${
                  currentTargetId === currentPlayer.id 
                  ? 'bg-red-600 border-red-500 text-white shadow-lg' 
                  : 'bg-red-900/20 hover:bg-red-900/40 border-red-900/50 text-red-100'
                }`}
              >
                Save Yourself
              </button>
            )}
          </div>
        </div>
      );
    } else {
      return (
        <div className="text-center py-6 flex flex-col items-center gap-3">
          <div className="flex items-center gap-4 mb-2">
            <i className="fa-solid fa-moon text-zinc-800 text-3xl"></i>
            <span className={`px-4 py-2 rounded-2xl text-lg font-black uppercase tracking-widest bg-zinc-900 text-zinc-400 border border-zinc-800`}>
              <i className="fa-solid fa-clock mr-2"></i> {gameState.nightTimer}s
            </span>
          </div>
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-bold">Waiting for actors...</p>
        </div>
      );
    }
  }

  if (gameState.phase === Phase.DISCUSSION) {
    return (
      <div className="space-y-4 py-2">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-red-500 font-serif text-lg uppercase tracking-widest">Discussion Phase</h3>
          <span className={`px-4 py-2 rounded-2xl text-lg font-black uppercase tracking-widest ${gameState.discussionTimer !== undefined && gameState.discussionTimer <= 10 ? 'bg-red-600 text-white animate-pulse' : 'bg-zinc-800 text-zinc-200 border border-zinc-700'}`}>
            <i className="fa-solid fa-clock mr-2"></i> {gameState.discussionTimer}s
          </span>
        </div>
        <p className="text-xs text-zinc-400 italic">Chat with everyone to find the Mafia. Discussion is open for all active players.</p>
      </div>
    );
  }

  if (gameState.phase === Phase.VOTING) {
    const hasVoted = !!gameState.votes[currentPlayer.id];
    const votesCount = Object.keys(gameState.votes).length;
    const totalAlive = gameState.players.filter(p => p.isAlive).length;

    return (
      <div className="space-y-4 py-2">
        <div className="flex justify-between items-end mb-2">
          <div>
            <h3 className="text-red-500 font-serif text-lg">
              {gameState.revotePlayers ? "TIE-BREAKER VOTE" : "CAST YOUR VOTE"}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-4 py-2 rounded-2xl text-lg font-black uppercase tracking-widest ${gameState.votingTimer !== undefined && gameState.votingTimer <= 5 ? 'bg-red-600 text-white animate-pulse' : 'bg-zinc-800 text-zinc-200 border border-zinc-700'}`}>
                <i className="fa-solid fa-clock mr-2"></i> {gameState.votingTimer}s
              </span>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">
                Select a player to eliminate
              </p>
            </div>
          </div>
          <div className="text-right">
             <span className="text-xl font-bold text-white">{votesCount}</span>
             <span className="text-xs text-zinc-500"> / {totalAlive} votes</span>
          </div>
        </div>

        {!hasVoted && currentPlayer.isAlive ? (
          <div className="bg-red-950/20 border border-red-900/40 p-3 rounded-xl text-center">
            <p className="text-xs text-red-200">Tap a player card to cast your vote. Chat input disabled during voting.</p>
          </div>
        ) : (
          <div className="bg-zinc-800/50 p-3 rounded-xl border border-zinc-700/50 text-center">
            <p className="text-xs text-zinc-400">Waiting for all votes to be tallied...</p>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default GameManager;
