import React, { useState, useEffect, useRef } from 'react';
import './AudioBar.css';
import { Button, CircularProgress } from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PauseIcon from '@mui/icons-material/Pause';
import SkipNextRoundedIcon from '@mui/icons-material/SkipNextRounded';
import SkipPreviousRoundedIcon from '@mui/icons-material/SkipPreviousRounded';
import VolumeDown from '@mui/icons-material/VolumeDown';
import VolumeUp from '@mui/icons-material/VolumeUp';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSettingsStore, selectDarkMode } from '../../store/useSettingsStore.js';
import ShortcutTooltip from '../ShortcutTooltip/ShortcutTooltip.jsx';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts.js';


const AudioBar = ({ audioFile, audioLoading, incrementVerseAudio, decrementVerseAudio }) => {
  const [isPlaying, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const darkMode = useSettingsStore(selectDarkMode);
  const windowSmall = useMediaQuery('(max-width:950px)');
  const isMobile = useMediaQuery('(max-width:600px)');
  const [isLoading, setLoading] = useState(false);

  // useEffect(() => {
  //   if (audioFile) {
  //     audioRef.current.currentTime = 0;
  //     setPlaying(true);
  //     audioRef.current.play().then(() => {

  //     });
  //   }
  // }, [audioFile]);

  useEffect(() => {
    if (audioFile) {
      setLoading(true);
      audioRef.current.currentTime = 0;
      audioRef.current.play()
        .then(() => {
          setPlaying(true);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error playing audio:", error);
          setLoading(false);
        });
    }
  }, [audioFile]);

  const playPauseHandler = () => {
    if (!audioFile || isLoading || audioLoading) {
      return;
    }
    const shouldPlay = audioRef.current.paused;
    if (shouldPlay) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
    setPlaying(shouldPlay);
  };

  const replayHandler = () => {
    if (!audioFile || isLoading || audioLoading) {
      return;
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play();
    setPlaying(true);
  };

  useKeyboardShortcuts({
    Space: playPauseHandler,
    MediaPlayPause: playPauseHandler, // the play/pause key some keyboards have
    r: replayHandler,
  });

  const volume = useSettingsStore((state) => state.volume);
  const setVolume = useSettingsStore((state) => state.setVolume);
  useEffect(() => {
    audioRef.current.volume = volume / 100;
  }, [volume]);

  const [time, setTime] = useState(0);
  const timelineChangeHandler = (e) => {
    const relativeTime = e?.target?.value;
    if (relativeTime && audioRef?.current?.currentTime) {
      setTime(relativeTime);
      audioRef.current.currentTime = audioRef.current.duration * (relativeTime / 100);
    }
  };

  const onEndedHandler = () => {
    if (useSettingsStore.getState().continuePlayingAudio) {
      incrementVerseAudio();
      return;
    }
    setPlaying(false);
    setTime(0);
  };

  const onTimeUpdateHandler = () => {
    const updateInterval = 0.25;
    const newTime = (audioRef.current.currentTime / audioRef.current.duration) * 100;

    if (Math.abs(newTime - time) >= updateInterval) {
      // Update the time state only if it has changed significantly
      setTime(newTime);
    }
  };

  function strPadLeft(string, pad, length) {
    return (new Array(length + 1).join(pad) + string).slice(-length);
  }

  const getCurrentTime = () => {
    if (!audioRef?.current?.currentTime) {
      return "00:00";
    }
    const thisTime = Math.floor(audioRef.current.currentTime);
    const minutes = Math.floor(thisTime / 60);
    const seconds = thisTime - minutes * 60;
    return strPadLeft(minutes, '0', 2) + ':' + strPadLeft(seconds, '0', 2);
  };

  const getEndTime = () => {
    if (!audioRef?.current?.duration) {
      return "00:00";
    }
    const endTime = Math.floor(audioRef.current.duration);
    const minutes = Math.floor(endTime / 60);
    const seconds = endTime - minutes * 60;
    return strPadLeft(minutes, '0', 2) + ':' + strPadLeft(seconds, '0', 2);
  };

  return (
    <div className={`bottom-bar ${darkMode ? 'dark' : 'light'}`}>
      <Stack spacing={2} direction={isMobile ? "column" : "row"} sx={{ width: isMobile ? '100% !important' : '300', mb: 0 }} alignItems="center">
        {isMobile && <>
          <Slider aria-label="timeline" value={time} onChange={timelineChangeHandler} sx={{ width: '100%', padding: '0px !important' }} className="timeline-slider" />
        </>}
        <audio
          ref={audioRef}
          src={audioFile}
          onPlay={() => setPlaying(true)}
          onPause={() => !audioRef.current?.ended && setPlaying(false)}
          onEnded={onEndedHandler}
          onTimeUpdate={onTimeUpdateHandler} />

        {isMobile ?
          <Stack direction="row">
            <Button onClick={decrementVerseAudio}>
              <SkipPreviousRoundedIcon />
            </Button>

            <ShortcutTooltip title="Play or pause (Space), replay (R)">
            <Button
              size="large"
              onClick={playPauseHandler}
              disabled={isLoading || audioLoading}
            >
              {isLoading || audioLoading ? (
                <CircularProgress size={24} />
              ) : isPlaying ? (
                <PauseIcon />
              ) : (
                <PlayArrowRoundedIcon />
              )}
            </Button>
            </ShortcutTooltip>

            <Button
              onClick={incrementVerseAudio}>
              <SkipNextRoundedIcon />
            </Button>
          </Stack> :

          <>
            <Button onClick={decrementVerseAudio}>
              <SkipPreviousRoundedIcon />
            </Button>

            <ShortcutTooltip title="Play or pause (Space), replay (R)">
            <Button
              size="large"
              onClick={playPauseHandler}
              disabled={isLoading || audioLoading}
            >
              {isLoading || audioLoading ? (
                <CircularProgress size={24} />
              ) : isPlaying ? (
                <PauseIcon />
              ) : (
                <PlayArrowRoundedIcon />
              )}
            </Button>
            </ShortcutTooltip>

            <Button
              onClick={incrementVerseAudio}>
              <SkipNextRoundedIcon />
            </Button>

            <div style={{ width: '10px' }}></div>
            <text>{getCurrentTime()} / {getEndTime()} </text>
            <Slider aria-label="timeline" value={time} onChange={timelineChangeHandler} sx={{ width: 300 }} className="timeline-slider" />

            {!windowSmall && <>
              <div style={{ width: '20px' }}></div>
              <VolumeDown color="inherit" />
              <Slider aria-label="Volume" value={volume} onChange={(e) => setVolume(e.target.value)} sx={{ width: 150 }} className="volume-slider" />
              <VolumeUp color="inherit" />
            </>}
          </>
        }
      </Stack>
    </div>
  );
};

export default AudioBar;
