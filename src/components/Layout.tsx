import Header from './Header';
import Footer from './Footer';
import React, { useCallback, useMemo, useState } from 'react';
import { ScreenSleepContext } from '../context/screenSleepContext';
import { useAudio } from '../hooks/useAudio';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { playOutSound, playButtonSound } = useAudio();
  const [isSleeping, setIsSleeping] = useState(false);

  const sleep = useCallback(() => {
    setIsSleeping((prev) => {
      if (!prev) playOutSound();
      return true;
    });
  }, [playOutSound]);

  const wake = useCallback(() => {
    setIsSleeping((prev) => {
      if (prev) playButtonSound();
      return false;
    });
  }, [playButtonSound]);

  const toggle = useCallback(() => {
    setIsSleeping((prev) => {
      if (prev) {
        playButtonSound();
        return false;
      }
      playOutSound();
      return true;
    });
  }, [playButtonSound, playOutSound]);

  const contextValue = useMemo(() => ({
    isSleeping,
    sleep,
    wake,
    toggle,
  }), [isSleeping, sleep, wake, toggle]);

  return (
    <ScreenSleepContext.Provider value={contextValue}>
      <div className="gameboy-bg">
        <div className="gameboy-shell" role="img" aria-label="Interface PC Pokémon rétro">
          <div className="gameboy-screen">
            <div className="screen-glare" aria-hidden="true" />
            <div className="scanlines" aria-hidden="true" />
            <div className="screen-content" aria-hidden={isSleeping}>
              <Header />
              <main className="flex-1 w-full fade-in">
                <div className="card">
                  {children}
                </div>
              </main>
              <Footer />
            </div>
            <div className={`sleep-overlay ${isSleeping ? 'sleep-overlay--visible' : ''}`} aria-live="polite">
              <div className="sleep-overlay-panel">
                <p className="sleep-overlay-title">Écran en veille</p>
                <p className="sleep-overlay-text">Appuie sur POWER pour rallumer ton PokéPC.</p>
                <button type="button" className="pixel-button" onClick={wake}>
                  POWER
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScreenSleepContext.Provider>
  );
};

export default Layout;
