import { createContext } from 'react';

export interface AudioContextValue {
  playButtonSound: () => void;
  playCreatedSound: () => void;
  playOutSound: () => void;
  volume: number;
  setVolume: (value: number) => void;
}

export const AudioContext = createContext<AudioContextValue | undefined>(undefined);
