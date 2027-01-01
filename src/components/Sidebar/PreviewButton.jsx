import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import { reciterLabel } from './reciters.js';

/** Plays or stops a short sample of a reciter; `preview` comes from useReciterPreview */
const PreviewButton = ({ reciter, preview }) => {
  const active = preview.reciterId === reciter.id;
  return (
    <IconButton
      onClick={() => active ? preview.stop() : preview.play(reciter.id)}
      aria-label={`${active ? 'Stop' : 'Hear'} ${reciterLabel(reciter)}`}
    >
      {!active ? <PlayArrowRoundedIcon /> : preview.loading ? <CircularProgress size={24} /> : <StopRoundedIcon />}
    </IconButton>
  );
};

export default PreviewButton;
