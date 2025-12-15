import { createContext } from 'react';

export interface ScreenSleepContextValue {
  isSleeping: boolean;
  sleep: () => void;
  wake: () => void;
  toggle: () => void;
}

export const ScreenSleepContext = createContext<ScreenSleepContextValue | undefined>(undefined);
