import { useCallback, useEffect, useRef, useState } from 'react';
import { getAudioUrl } from '../../backend.js';
import { playableAudioUrl } from '../../utils.js';
import { useSettingsStore } from '../../store/useSettingsStore.js';

const IDLE = { reciterId: null, loading: false };

/** Plays Al-Fatihah 1 by a reciter, one at a time. Returns which reciter is playing, if any. */
const useReciterPreview = () => {
  const [state, setState] = useState(IDLE);
  const audioRef = useRef(null); // the current sample; a newer one (or null) makes older ones stop mattering

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setState(IDLE);
  }, []);

  const play = useCallback(async (reciterId) => {
    audioRef.current?.pause();
    // don't talk over a verse that's already playing
    document.querySelectorAll('audio').forEach((element) => element.pause());

    const audio = new Audio();
    audioRef.current = audio;
    setState({ reciterId, loading: true });
    try {
      audio.src = playableAudioUrl(await getAudioUrl(1, 1, reciterId));
      if (audioRef.current !== audio) return;
      audio.volume = useSettingsStore.getState().volume / 100;
      audio.onended = () => audioRef.current === audio && stop();
      await audio.play();
      if (audioRef.current === audio) setState({ reciterId, loading: false });
    } catch (error) {
      if (audioRef.current !== audio) return; // stopped or replaced while loading
      console.error('Failed to play the reciter sample:', error);
      stop();
    }
  }, [stop]);

  useEffect(() => () => audioRef.current?.pause(), []);

  return { ...state, play, stop };
};

export default useReciterPreview;
