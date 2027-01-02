// Utilities
import { defineStore } from 'pinia'
import { AIDifficulty } from '../AI/common'
import MoveSound from '@/assets/Move.ogg'
import CaptureSound from '@/assets/Capture.ogg'

const DEFAULT_SOUND_VOLUME = 80
const SOUND_VOLUME_KEY = 'nichess-sound-volume'

export const POINTS_TEXT_THEMES = [
  { value: 'light-gold-1', title: 'Light Gold 1', description: 'Bright gold labels with a warm outline.' },
  { value: 'light-gold-2', title: 'Light Gold 2', description: 'Bright gold labels with a darker outline.' },
  { value: 'dark-gold-1', title: 'Dark Gold 1', description: 'Darker gold labels with a warm outline.' },
  { value: 'dark-gold-2', title: 'Dark Gold 2', description: 'Darker gold labels with a darker outline.' },
]

export const useAppStore = defineStore('app', {
  state: () => ({
    boardWorker: null,
    modelReady: false,
    modelLoading: false,
    modelCached: null,
    modelDownloadConsent: loadModelDownloadConsentSetting(),
    selectedDifficulty: loadDifficultySetting(),
    selectedColor: loadColorSetting(),
    selectedPointsTextTheme: loadPointsTextThemeSetting(),
    abilityPointsVisible: loadAbilityPointsVisibleSetting(),
    soundEnabled: loadSoundSetting(),
    soundVolume: loadSoundVolume(),
    savedGames: loadSavedGames(),
    analysisData: null,
    savedNostrGames: loadSavedNostrGames()
  }),
  getters: {
    selectedDifficultyLabel: (state) => state.selectedDifficulty.label
  },
  actions: {
    initBoardWorker() {
      if (!this.boardWorker) {
        this.boardWorker = new Worker(new URL('../AI/boardWorker.ts', import.meta.url), {
          type: 'module'
        });
      }
      return this.boardWorker;
    },
    cleanupBoardWorker() {
      if (this.boardWorker) {
        this.boardWorker.terminate();
        this.boardWorker = null;
      }
    },
    setModelReady(ready) {
      this.modelReady = ready;
      if (ready) this.modelCached = true;
    },
    setModelLoading(loading) {
      this.modelLoading = loading;
    },
    grantModelDownloadConsent() {
      this.modelDownloadConsent = true;
      localStorage.setItem('nichess-model-download-consent', JSON.stringify(true));
    },
    async refreshModelCacheStatus() {
      if (!('caches' in globalThis)) {
        this.modelCached = false;
        return;
      }

      try {
        const cache = await caches.open('tfjs-model-cache');
        const modelUrl = new URL('/model.json', globalThis.location.origin);
        const modelResponse = await cache.match(modelUrl.href);
        if (!modelResponse) {
          this.modelCached = false;
          return;
        }

        const manifest = await modelResponse.clone().json();
        const modelFiles = manifest.weightsManifest.flatMap(group => group.paths);
        const cachedFiles = await Promise.all(modelFiles.map(path => {
          return cache.match(new URL(path, modelUrl).href);
        }));
        this.modelCached = cachedFiles.every(Boolean);
      } catch (error) {
        console.warn('Unable to check the AI model cache:', error);
        this.modelCached = false;
      }
    },
    setDifficulty(difficultyConfig) {
      this.selectedDifficulty = difficultyConfig;
      saveDifficultySetting(difficultyConfig.level);
    },
    setDifficultyByLevel(level) {
      this.selectedDifficulty = AIDifficulty.getConfig(level);
      saveDifficultySetting(level);
    },
    setColor(color) {
      this.selectedColor = color;
      saveColorSetting(color);
    },
    setPointsTextTheme(theme) {
      const nextTheme = POINTS_TEXT_THEMES.some(option => option.value === theme) ? theme : 'dark-gold-2';
      this.selectedPointsTextTheme = nextTheme;
      savePointsTextThemeSetting(nextTheme);
    },
    setAbilityPointsVisible(visible) {
      this.abilityPointsVisible = visible;
      saveAbilityPointsVisibleSetting(visible);
    },
    setSoundEnabled(enabled) {
      this.soundEnabled = enabled;
      saveSoundSetting(enabled);
    },
    toggleSound() {
      this.setSoundEnabled(!this.soundEnabled);
    },
    setSoundVolume(volume) {
      this.soundVolume = normalizeSoundVolume(volume)
      localStorage.setItem(SOUND_VOLUME_KEY, String(this.soundVolume))
    },
    playMoveSound(isAttack = false) {
      if (!this.soundEnabled || this.soundVolume === 0) return
      const audio = new Audio(isAttack ? CaptureSound : MoveSound)
      audio.volume = this.soundVolume / 100
      audio.play().catch(() => {})
    },
    saveGame(gameData) {
      const filtered = this.savedGames.filter(g => g.gameId !== gameData.gameId)
      filtered.push({ ...gameData, savedAt: Date.now() })
      filtered.sort((a, b) => b.savedAt - a.savedAt)
      this.savedGames = filtered.slice(0, MAX_SAVED_GAMES)
      persistSavedGames(this.savedGames)
    },
    deleteGame(gameId) {
      this.savedGames = this.savedGames.filter(g => g.gameId !== gameId)
      persistSavedGames(this.savedGames)
    },
    refreshSavedGames() {
      this.savedGames = loadSavedGames()
    },
    saveNostrGame(gameData) {
      const filtered = this.savedNostrGames.filter(g => g.gameId !== gameData.gameId)
      filtered.push({ ...gameData, savedAt: Date.now() })
      filtered.sort((a, b) => b.savedAt - a.savedAt)
      this.savedNostrGames = filtered.slice(0, MAX_SAVED_NOSTR_GAMES)
      persistSavedNostrGames(this.savedNostrGames)
    },
    deleteNostrGame(gameId) {
      this.savedNostrGames = this.savedNostrGames.filter(g => g.gameId !== gameId)
      persistSavedNostrGames(this.savedNostrGames)
    },
    refreshSavedNostrGames() {
      this.savedNostrGames = loadSavedNostrGames()
    },
    setAnalysisData(data) {
      this.analysisData = data
    },
    consumeAnalysisData() {
      const data = this.analysisData
      this.analysisData = null
      return data
    }
  }
})

function loadSoundSetting() {
  const stored = localStorage.getItem('nichess-sound-enabled');
  return stored !== null ? JSON.parse(stored) : true;
}

function saveSoundSetting(enabled) {
  localStorage.setItem('nichess-sound-enabled', JSON.stringify(enabled));
}

function normalizeSoundVolume(volume) {
  return Number.isInteger(volume) && volume >= 0 && volume <= 100 ? volume : DEFAULT_SOUND_VOLUME
}

function loadSoundVolume() {
  const stored = localStorage.getItem(SOUND_VOLUME_KEY)
  return normalizeSoundVolume(stored?.trim() ? Number(stored) : null)
}

function loadModelDownloadConsentSetting() {
  try {
    return JSON.parse(localStorage.getItem('nichess-model-download-consent') || 'false') === true;
  } catch {
    return false;
  }
}

function loadDifficultySetting() {
  const stored = localStorage.getItem('nichess-difficulty-level');
  const level = stored !== null ? JSON.parse(stored) : AIDifficulty.DEFAULT_LEVEL;
  return AIDifficulty.getConfig(level);
}

function saveDifficultySetting(level) {
  localStorage.setItem('nichess-difficulty-level', JSON.stringify(level));
}

function loadColorSetting() {
  const stored = localStorage.getItem('nichess-selected-color');
  return stored !== null ? JSON.parse(stored) : 'white';
}

function saveColorSetting(color) {
  localStorage.setItem('nichess-selected-color', JSON.stringify(color));
}

function loadPointsTextThemeSetting() {
  try {
    const stored = localStorage.getItem('nichess-points-text-theme') ?? localStorage.getItem('nichess-health-text-theme');
    const theme = stored !== null ? JSON.parse(stored) : 'dark-gold-2';
    return POINTS_TEXT_THEMES.some(option => option.value === theme) ? theme : 'dark-gold-2';
  } catch {
    return 'dark-gold-2';
  }
}

function savePointsTextThemeSetting(theme) {
  localStorage.setItem('nichess-points-text-theme', JSON.stringify(theme));
}

function loadAbilityPointsVisibleSetting() {
  try {
    const stored = localStorage.getItem('nichess-ability-points-visible');
    return stored !== null ? JSON.parse(stored) : false;
  } catch {
    return false;
  }
}

function saveAbilityPointsVisibleSetting(visible) {
  localStorage.setItem('nichess-ability-points-visible', JSON.stringify(visible));
}

const SAVED_GAMES_KEY = 'nichess-saved-games'
export const MAX_SAVED_GAMES = 30

function loadSavedGames() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_GAMES_KEY) || '[]')
  } catch {
    return []
  }
}

function persistSavedGames(games) {
  localStorage.setItem(SAVED_GAMES_KEY, JSON.stringify(games))
}

export function loadGame(gameId) {
  return loadSavedGames().find(g => g.gameId === gameId) || null
}

const SAVED_NOSTR_GAMES_KEY = 'nichess-saved-nostr-games'
export const MAX_SAVED_NOSTR_GAMES = 30

function loadSavedNostrGames() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_NOSTR_GAMES_KEY) || '[]')
  } catch {
    return []
  }
}

function persistSavedNostrGames(games) {
  localStorage.setItem(SAVED_NOSTR_GAMES_KEY, JSON.stringify(games))
}
