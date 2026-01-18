import { GoogleGenAI, Type } from "@google/genai";
import { Player, Role, Message, GameState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCPUDecision = async (
  cpuPlayer: Player,
  gameState: GameState,
  history: Message[],
  restrictedTargets?: string[]
): Promise<string> => {
  const alivePlayers = gameState.players.filter(p => p.isAlive && p.id !== cpuPlayer.id);
  const eligibleTargets = restrictedTargets 
    ? alivePlayers.filter(p => restrictedTargets.includes(p.id))
    : alivePlayers;
  
  const targetNames = eligibleTargets.map(p => `${p.name} (ID: ${p.id})`).join(", ");

  const prompt = `
    Role: ${cpuPlayer.role}. Goal: ${cpuPlayer.role === Role.MAFIA ? 'Eliminate town' : 'Find Mafia'}.
    Phase: ${gameState.phase}. Targets: ${targetNames}.
    Recent: ${history.slice(-3).map(m => m.text).join(". ")}
    Respond ONLY with the EXACT ID of your target. No other text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 5,
        thinkingConfig: { thinkingBudget: 0 }
      },
    });

    const result = response.text.trim();
    const target = eligibleTargets.find(p => result.includes(p.id))?.id || eligibleTargets[0].id;
    return target;
  } catch (error) {
    return eligibleTargets[0].id;
  }
};

export const getCPUMessage = async (
  cpuPlayer: Player,
  gameState: GameState,
  history: Message[],
  isSpeech: boolean = false
): Promise<string> => {
  const alivePlayers = gameState.players.filter(p => p.isAlive).map(p => p.name).join(", ");
  
  const prompt = `
    Identity: ${cpuPlayer.name}. Role: ${cpuPlayer.role}.
    Current Phase: Discussion.
    STRICT OBJECTIVE: In 1 short sentence (max 15 words), explain who you are and why you are NOT mafia.
    
    Behavior:
    - If MAFIA: Lie convincingly. Claim innocence based on your "helpful" personality or fake role.
    - If NOT MAFIA: Be firm and honest about your contribution to the city's survival.
    
    Current State: Day ${gameState.dayNumber}. Alive: ${alivePlayers}.
    Respond now:
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
        maxOutputTokens: 40,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text.trim();
  } catch (error) {
    return cpuPlayer.role === Role.MAFIA ? "I'm just a simple resident trying to help my neighbors survive." : "I have always worked for the good of this city and would never betray my fellow citizens.";
  }
};

export const getGameNarration = async (events: string): Promise<string> => {
  const prompt = `Short narration (1 sentence): ${events}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        maxOutputTokens: 30,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text.trim();
  } catch (error) {
    return events;
  }
};