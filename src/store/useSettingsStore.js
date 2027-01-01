import { create } from "zustand";

// Settings shared between the sidebar and the audio/visual mode toggle.
// Stored under the existing plain localStorage keys so other code reading them keeps working.

const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

// 'darkMode' is only saved once the user picks light or dark; no saved value means follow the system
const getSavedThemeMode = () => {
  const saved = localStorage.getItem('darkMode');
  if (saved === null) return 'system';
  return saved === 'false' ? 'light' : 'dark';
};

export const useSettingsStore = create((set) => ({
  themeMode: getSavedThemeMode(), // 'system', 'light' or 'dark'
  systemDark: systemDarkQuery.matches,
  hideVerse: localStorage.getItem('alwaysHideVerse') === 'true',
  autoPlayAudio: localStorage.getItem('autoPlayAudio') === 'true',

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
