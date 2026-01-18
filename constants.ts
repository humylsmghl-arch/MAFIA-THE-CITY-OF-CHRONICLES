
import { Role, MissionType, Mission, MapData } from './types';

export const ROLE_GOALS = {
  [Role.MAFIA]: "Eliminate non-Mafia players until you have equal or greater numbers.",
  [Role.DOCTOR]: "Protect players from Mafia attacks during the night.",
  [Role.DETECTIVE]: "Investigate players at night to reveal their allegiance.",
  [Role.CIVILIAN]: "Find and eliminate all Mafia members through voting during the day."
};

export const AVATAR_DATA = [
  { id: 'av1', url: 'https://picsum.photos/seed/p1/200', price: 0 },
  { id: 'av2', url: 'https://picsum.photos/seed/p2/200', price: 0 },
  { id: 'av3', url: 'https://picsum.photos/seed/p3/200', price: 200 },
  { id: 'av4', url: 'https://picsum.photos/seed/p4/200', price: 200 },
  { id: 'av5', url: 'https://picsum.photos/seed/p5/200', price: 500 },
  { id: 'av6', url: 'https://picsum.photos/seed/p6/200', price: 500 },
  { id: 'av7', url: 'https://picsum.photos/seed/p7/200', price: 1000 },
  { id: 'av8', url: 'https://picsum.photos/seed/p8/200', price: 1000 },
  { id: 'av9', url: 'https://picsum.photos/seed/p9/200', price: 2500 },
  { id: 'av10', url: 'https://picsum.photos/seed/p10/200', price: 5000 },
];

export const MAPS_DATA: MapData[] = [
  { id: 'map1', name: 'Haunted Obsidian Castle', price: 0, adsRequired: 0, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1519074063912-ad2fe3f5190a?q=80&w=1200' },
  { id: 'map2', name: 'Whispering Hollow', price: 10000, adsRequired: 5, scariness: 'Low', thumbnail: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=800' },
  { id: 'map3', name: 'Dead Man\'s Point', price: 11500, adsRequired: 6, scariness: 'Low', thumbnail: 'https://images.unsplash.com/photo-1505533321630-975218a5f66f?q=80&w=800' },
  { id: 'map4', name: 'Mansion of Shadows', price: 13000, adsRequired: 8, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800' },
  { id: 'map5', name: 'Forgotten Asylum', price: 14500, adsRequired: 9, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1516053303027-24bf5aa6cc1c?q=80&w=800' },
  { id: 'map6', name: 'Shadowed Sewers', price: 15000, adsRequired: 10, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1542153928-842239634d40?q=80&w=800' },
  { id: 'map7', name: 'Silent Graveyard', price: 15500, adsRequired: 15, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=800' },
  { id: 'map8', name: 'Gothic Cathedral', price: 16500, adsRequired: 20, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1548263544-77038e1215f9?q=80&w=800' },
  { id: 'map9', name: 'Midnight Docks', price: 17500, adsRequired: 20, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=800' },
  { id: 'map10', name: 'Crimson Hotel', price: 18500, adsRequired: 20, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800' },
  { id: 'map11', name: 'Whisper Woods', price: 19500, adsRequired: 20, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800' },
  { id: 'map12', name: 'Ghost Town', price: 20000, adsRequired: 20, scariness: 'Medium', thumbnail: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?q=80&w=800' },
  { id: 'map13', name: 'Phantom Circus', price: 21500, adsRequired: 25, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1547623641-82fbb83476e9?q=80&w=800' },
  { id: 'map14', name: 'Cursed Library', price: 23000, adsRequired: 25, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=800' },
  { id: 'map15', name: 'Obsidian Mine', price: 24500, adsRequired: 26, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?q=80&w=800' },
  { id: 'map16', name: 'Bleeding Island', price: 26000, adsRequired: 27, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1505118380757-91f5f5832de0?q=80&w=800' },
  { id: 'map17', name: 'Void Station', price: 27500, adsRequired: 28, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=800' },
  { id: 'map18', name: 'Abyss Theatre', price: 28500, adsRequired: 29, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?q=80&w=800' },
  { id: 'map19', name: 'Hell’s Gate', price: 29500, adsRequired: 30, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1517030330234-94c4fa948ebc?q=80&w=800' },
  { id: 'map20', name: 'Eternal Nightmare', price: 30000, adsRequired: 30, scariness: 'High', thumbnail: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=800' },
];

export const AVATARS = AVATAR_DATA.map(a => a.url);
export const WIN_REWARD = 250;
export const DAILY_REWARD = 100;
export const SYSTEM_ID = 'SYSTEM';

export const MISSION_TEMPLATES = [
  { type: MissionType.WIN_GAME, description: "Secure victory for your side", goal: 1, reward: 500 },
  { type: MissionType.PLAY_GAME, description: "Complete matches in the dark city", goal: 3, reward: 300 },
  { type: MissionType.SURVIVE_NIGHT, description: "Live through the night as a Civilian", goal: 2, reward: 200 },
  { type: MissionType.VOTE_CORRECT, description: "Identify a Mafia member during voting", goal: 1, reward: 400 },
  { type: MissionType.KILL_PLAYER, description: "Eliminate a player as the Mafia", goal: 1, reward: 300 },
  { type: MissionType.PROTECT_PLAYER, description: "Successfully protect a victim as Doctor", goal: 1, reward: 400 },
  { type: MissionType.INVESTIGATE_MAFIA, description: "Expose a Mafia member as Detective", goal: 1, reward: 400 },
  { type: MissionType.PLAY_GAME, description: "Participate in simulations", goal: 5, reward: 600 },
  { type: MissionType.WIN_GAME, description: "Become the master of deception", goal: 2, reward: 1000 },
  { type: MissionType.SURVIVE_NIGHT, description: "Dodge death twice", goal: 2, reward: 300 },
];

export const generateDailyMissions = (): Mission[] => {
  return MISSION_TEMPLATES.map((t, idx) => ({
    id: `mission-${Date.now()}-${idx}`,
    ...t,
    progress: 0,
    completed: false
  }));
};
