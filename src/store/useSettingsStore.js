import { create } from "zustand";

// Settings chosen in the sidebar (some also from the audio/visual mode toggle and the audio bar).
// Stored under the existing plain localStorage keys so other code reading them keeps working.

const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

// 'darkMode' is only saved once the user picks light or dark; no saved value means follow the system
const getSavedThemeMode = () => {
  const saved = localStorage.getItem('darkMode');
  if (saved === null) return 'system';
  return saved === 'false' ? 'light' : 'dark';
};

const savedNumber = (key, fallback) => {
  const saved = localStorage.getItem(key);
  return saved === null || Number.isNaN(Number(saved)) ? fallback : Number(saved);
};

// how much each text size step scales the verse text
export const TEXT_SIZES = { 1: 0.7, 2: 0.85, 3: 1, 4: 1.2, 5: 1.4 };

export const useSettingsStore = create((set) => ({
  themeMode: getSavedThemeMode(), // 'system', 'light' or 'dark'
  systemDark: systemDarkQuery.matches,
  hideVerse: localStorage.getItem('alwaysHideVerse') === 'true',
  autoPlayAudio: localStorage.getItem('autoPlayAudio') === 'true',
  continuePlayingAudio: localStorage.getItem('continuePlayingAudio') !== 'false',
  reciterId: savedNumber('reciterId', 6),
  volume: savedNumber('volume', 100), // 0 to 100
  font: localStorage.getItem('selectedFont') || 'v1', // 'v1', 'v2' or 'uthmani'
  textSize: savedNumber('textSize', 3), // a key of TEXT_SIZES
  randomizeMode: localStorage.getItem('randomizeMode') || 'byPage', // 'byPage' or 'byVerse'

  setThemeMode: (themeMode) => {
    if (themeMode === 'system') {
      localStorage.removeItem('darkMode');
    } else {
      localStorage.setItem('darkMode', themeMode === 'dark');
    }
    set({ themeMode });
  },

  setHideVerse: (hideVerse) => {
    localStorage.setItem('alwaysHideVerse', hideVerse);
    set({ hideVerse });
  },

  setAutoPlayAudio: (autoPlayAudio) => {
    localStorage.setItem('autoPlayAudio', autoPlayAudio);
    set({ autoPlayAudio });
  },

  setContinuePlayingAudio: (continuePlayingAudio) => {
    localStorage.setItem('continuePlayingAudio', continuePlayingAudio);
    set({ continuePlayingAudio });
  },

  setReciterId: (reciterId) => {
    localStorage.setItem('reciterId', reciterId);
    set({ reciterId });
  },

  setVolume: (volume) => {
    localStorage.setItem('volume', volume);
    set({ volume });
  },

  setFont: (font) => {
    localStorage.setItem('selectedFont', font);
    set({ font });
  },

  setTextSize: (textSize) => {
    localStorage.setItem('textSize', textSize);
    set({ textSize });
  },

  setRandomizeMode: (randomizeMode) => {
    localStorage.setItem('randomizeMode', randomizeMode);
    set({ randomizeMode });
  },

  // audio mode = hide the verse and auto-play it; visual mode = the opposite
  setMode: (mode) => {
    const audio = mode === 'audio';
    localStorage.setItem('alwaysHideVerse', audio);
    localStorage.setItem('autoPlayAudio', audio);
    set({ hideVerse: audio, autoPlayAudio: audio });
  }
}));

// keeps the app in step when the system theme changes while it is open
systemDarkQuery.addEventListener('change', (event) => {
  useSettingsStore.setState({ systemDark: event.matches });
});

export const selectDarkMode = (state) => state.themeMode === 'system' ? state.systemDark : state.themeMode === 'dark';

export const selectMode = (state) => (state.hideVerse && state.autoPlayAudio) ? 'audio' : 'visual';
