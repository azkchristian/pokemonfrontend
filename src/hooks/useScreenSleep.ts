import { useContext } from 'react';
import { ScreenSleepContext } from '../context/screenSleepContext';

export const useScreenSleep = () => {
  const ctx = useContext(ScreenSleepContext);
  if (!ctx) {
    throw new Error('useScreenSleep must be used within the Layout component');
  }
  return ctx;
};
