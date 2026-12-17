// Persistent progress in localStorage
const STORAGE_KEY = 'lego_meow_save_v1';

const DEFAULT_SAVE = {
  coins: 20,
  selectedSkin: 'calico',
  unlockedSkins: ['calico'],
  unlockedLevel: 1,
  discoveredSpecies: ['red'],
  caughtBySpecies: {},
  totalCaught: 0,
  bossDefeated: 0,
  claimedQuests: [],
  highScore: 0,
  muted: false,
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, unlockedSkins: [...DEFAULT_SAVE.unlockedSkins], discoveredSpecies: [...DEFAULT_SAVE.discoveredSpecies], caughtBySpecies: {}, claimedQuests: [] };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : ['calico'],
      discoveredSpecies: Array.isArray(parsed.discoveredSpecies) ? parsed.discoveredSpecies : ['red'],
      caughtBySpecies: parsed.caughtBySpecies && typeof parsed.caughtBySpecies === 'object' ? parsed.caughtBySpecies : {},
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
    };
  } catch {
    return { ...DEFAULT_SAVE, unlockedSkins: ['calico'], discoveredSpecies: ['red'], caughtBySpecies: {}, claimedQuests: [] };
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage quota errors
  }
}
