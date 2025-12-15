import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AudioContext } from './audioContext';

const buttonSelectors = [
  'button',
  'input[type="button"]',
  'input[type="submit"]',
  '.pixel-button',
  '.btn-neon',
  '.box-action-button',
  '.box-nav-button',
  '.hud-link',
  '.box-list-close',
  '.box-list-card',
  '.box-slot.filled',
  '[data-sfx-button="true"]',
].join(', ');

const outSelectors = [
  '[data-sfx-out="true"]',
].join(', ');

const playClip = (src: string, volume = 1) => {
  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.volume = volume;
  audio.currentTime = 0;
  void audio.play().catch(() => undefined);
};

export const AudioProvider = ({ children }: { children: ReactNode }) => {
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const [volume, setVolumeState] = useState(0.6);
  const volumeRef = useRef(volume);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (bgmRef.current) {
      bgmRef.current.volume = 0.4 * clamped;
    }
  }, []);

  const playButtonSound = useCallback(() => {
    playClip('/button.mp3', 0.65 * volume);
  }, [volume]);

  const playCreatedSound = useCallback(() => {
    playClip('/created.mp3', volume);
  }, [volume]);

  const playOutSound = useCallback(() => {
    playClip('/out.mp3', volume);
  }, [volume]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const bgm = new Audio('/ost1.mp3');
    bgm.loop = true;
    bgm.volume = 0.4 * volumeRef.current;
    bgmRef.current = bgm;

    const resumeAfterInteraction = () => {
      document.removeEventListener('pointerdown', resumeAfterInteraction);
      void bgm.play().catch(() => undefined);
    };

    const start = bgm.play();
    if (start) {
      start.catch(() => {
        document.addEventListener('pointerdown', resumeAfterInteraction, { once: true });
      });
    }

    return () => {
      bgm.pause();
      bgmRef.current = null;
      document.removeEventListener('pointerdown', resumeAfterInteraction);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerListener = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      if (target.closest(outSelectors)) {
        playOutSound();
        return;
      }

      if (target.closest(buttonSelectors)) {
        playButtonSound();
      }
    };

    document.addEventListener('pointerdown', pointerListener);
    return () => {
      document.removeEventListener('pointerdown', pointerListener);
    };
  }, [playButtonSound, playOutSound]);

  const value = useMemo(() => ({
    playButtonSound,
    playCreatedSound,
    playOutSound,
    volume,
    setVolume,
  }), [playButtonSound, playCreatedSound, playOutSound, volume, setVolume]);

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
};
