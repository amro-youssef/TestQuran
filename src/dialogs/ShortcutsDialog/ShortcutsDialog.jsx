import React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import './ShortcutsDialog.css';

const SHORTCUTS = {
  'Practice': [
    ['Enter', 'New random verse'],
    ['E', 'Show or hide the next verses'],
    ['H', 'Reveal the next hidden verse, or hide them all again'],
    ['Shift + H', 'Show or hide every verse'],
    ['Space', 'Play or pause the audio'],
    ['R', 'Replay the audio from the start'],
  ],
  'Test': [
    ['E', 'Show or hide the answer'],
    ['1', 'Mark as wrong'],
    ['2', 'Mark as right'],
    ['Enter', 'Next question, once marked'],
  ],
  'Anywhere': [
    ['?', 'Show this list'],
  ],
};

const ShortcutsDialog = ({ open, onClose }) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
    <DialogTitle>Keyboard shortcuts</DialogTitle>
    <DialogContent>
      {Object.entries(SHORTCUTS).map(([page, shortcuts]) => (
        <section key={page} className="shortcuts-section">
          <h3>{page}</h3>
          <dl>
            {shortcuts.map(([key, action]) => (
              <div key={key}>
                <dt><kbd>{key}</kbd></dt>
                <dd>{action}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Close</Button>
    </DialogActions>
  </Dialog>
);

export default ShortcutsDialog;
