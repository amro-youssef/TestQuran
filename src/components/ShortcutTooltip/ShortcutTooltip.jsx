import React from 'react';
import Tooltip from '@mui/material/Tooltip';
import { useShowShortcutHints } from '../../hooks/useKeyboardShortcuts.js';

// Shows a button's keyboard shortcut on hover. Does nothing on touch devices.
const ShortcutTooltip = ({ title, children }) => {
  const showHints = useShowShortcutHints();
  if (!showHints) return children;

  return (
    <Tooltip title={title} enterDelay={400} arrow describeChild disableInteractive>
      {/* the span lets the tooltip work while the button is disabled */}
      <span style={{ display: 'inline-flex' }}>{children}</span>
    </Tooltip>
  );
};

export default ShortcutTooltip;
