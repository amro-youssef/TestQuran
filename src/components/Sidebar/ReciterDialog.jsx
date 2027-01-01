import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import PreviewButton from './PreviewButton.jsx';
import { reciterLabel } from './reciters.js';

const ReciterDialog = ({ open, onClose, reciters, value, onChange, preview }) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
    <DialogTitle>Reciter</DialogTitle>
    <DialogContent>
      <RadioGroup value={value} onChange={(event) => onChange(Number(event.target.value))} aria-label="Reciter">
        {reciters.map((reciter) => (
          <div key={reciter.id} className="reciter-option">
            <FormControlLabel value={reciter.id} control={<Radio />} label={reciterLabel(reciter)} />
            <PreviewButton reciter={reciter} preview={preview} />
          </div>
        ))}
      </RadioGroup>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Done</Button>
    </DialogActions>
  </Dialog>
);

export default ReciterDialog;
