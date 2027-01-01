import { useEffect, useRef } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';

const TEXT_FIELDS = 'textarea, select, [contenteditable="true"], [role="combobox"], input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"])';
const CONTROLS = 'button, a[href], input, [role="button"]';
const OPEN_MODAL = '.MuiModal-root:not(.MuiModal-hidden)';

// Enter and Space already press whichever control has focus. That should win for someone moving around with Tab,
// but not when a button is only focused because it was the last thing clicked.
let focusMovedByKeyboard = false;
window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') focusMovedByKeyboard = true;
}, true);
window.addEventListener('pointerdown', () => { focusMovedByKeyboard = false; }, true);

/**
 * The name of the pressed key: 'Enter', 'Space', '?', or a lowercase letter or digit.
 * Keyboards that don't type Latin letters (e.g. Arabic) fall back to the key's physical position.
 */
const getShortcutKey = ({ key, code }) => {
  if (key === ' ') return 'Space';
  if (key === '؟') return '?';
  if (/^[a-z0-9?]$/i.test(key)) return key.toLowerCase();
  const physical = /^(?:Key|Digit|Numpad)([A-Z0-9])$/.exec(code);
  return physical ? physical[1].toLowerCase() : key;
};

/**
 * Runs shortcuts[key] when that key is pressed, e.g. { Enter: nextVerse, e: expand }.
 * A key whose value is falsy is left to the browser. Ignored while typing or while a dialog or the sidebar is open.
 */
export const useKeyboardShortcuts = (shortcuts) => {
  const latest = useRef(shortcuts);
  latest.current = shortcuts;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = getShortcutKey(event);
      const shortcut = latest.current[key];
      if (!shortcut) return;

      const target = event.target;
      if (target.closest?.(TEXT_FIELDS) || document.querySelector(OPEN_MODAL)) return;
      const focusedControl = target.closest?.(CONTROLS);
      if (focusedControl && (key === 'Enter' || key === 'Space')) {
        if (focusMovedByKeyboard) return;
        focusedControl.blur(); // otherwise releasing Space would still press it in some browsers
      }

      event.preventDefault();
      if (!event.repeat) shortcut(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};

// shortcut hints are only worth showing on devices likely to have a keyboard
export const useShowShortcutHints = () => useMediaQuery('(hover: hover) and (pointer: fine)');
