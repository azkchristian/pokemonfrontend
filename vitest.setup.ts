// Vitest setup: add jest-dom matchers and stub HTMLMediaElement play/pause for jsdom
import '@testing-library/jest-dom';

(function () {
  if (typeof window !== 'undefined' && window.HTMLMediaElement) {
    try {
      Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
        configurable: true,
        value: function play() {
          return Promise.resolve();
        },
      });
    } catch {
      // Ignore if jsdom already polyfilled play
    }

    try {
      Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
        configurable: true,
        value: function pause() {
          return undefined;
        },
      });
    } catch {
      // Ignore if jsdom already polyfilled pause
    }
  }
})();
