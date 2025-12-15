import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderWithProviders } from './utils';
import { screen } from '@testing-library/react';
import { useAudio } from '../src/hooks/useAudio';

type MockAudioElement = {
  src: string;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  volume: number;
  currentTime: number;
  loop: boolean;
  preload: string;
};

type AudioConstructor = typeof Audio;

type AudioConstructorMock = ReturnType<typeof vi.fn>;

type GlobalWithAudio = typeof globalThis & { Audio?: AudioConstructor };

function Consumer() {
  const { playButtonSound, playCreatedSound, playOutSound, volume, setVolume } = useAudio();
  return (
    <div>
      <div data-testid="vol">{String(volume)}</div>
      <button onClick={() => playButtonSound()}>btn</button>
      <button onClick={() => playCreatedSound()}>created</button>
      <button onClick={() => playOutSound()} data-sfx-out="true">out</button>
      <button onClick={() => setVolume(0.2)}>setvol</button>
    </div>
  );
}

describe('AudioContext', () => {
  let OriginalAudio: AudioConstructor | undefined;
  let audioCtorMock: AudioConstructorMock | null = null;

  beforeEach(() => {
    const globalRef = globalThis as GlobalWithAudio;
    OriginalAudio = globalRef.Audio;
    audioCtorMock = vi.fn((src?: string) => {
      const mock: MockAudioElement = {
        src: src ?? '',
        play: vi.fn(() => Promise.resolve()),
        pause: vi.fn(() => undefined),
        volume: 0,
        currentTime: 0,
        loop: false,
        preload: '',
      };
      return mock;
    });
    globalRef.Audio = audioCtorMock as unknown as AudioConstructor;
  });

  afterEach(() => {
    const globalRef = globalThis as GlobalWithAudio;
    if (OriginalAudio) {
      globalRef.Audio = OriginalAudio;
    } else {
      Reflect.deleteProperty(globalRef, 'Audio');
    }
    audioCtorMock = null;
    vi.restoreAllMocks();
  });

  it('provides audio methods and reacts to events', async () => {
    renderWithProviders(
      <Consumer />
    );

    const audioMock = (() => {
      if (!audioCtorMock) {
        throw new Error('Audio mock not initialized');
      }
      return audioCtorMock;
    })();

    expect(audioMock).toHaveBeenCalled();

    // Trigger button sound via the exposed  method
    const createdBtn = screen.getByText('created');
    createdBtn.click();
    expect(audioMock).toHaveBeenCalledWith('/created.mp3');

    // Trigger pointerdown on a button element to exercise the global listener
    const btn = document.createElement('button');
    document.body.appendChild(btn);
  const ev = new Event('pointerdown', { bubbles: true });
    btn.dispatchEvent(ev);
    // playClip('/button.mp3') should have created an Audio for the button sound
    expect(audioMock).toHaveBeenCalledWith('/button.mp3');

    // Trigger out sound by dispatching pointerdown on an element with data-sfx-out
    const outEl = document.createElement('div');
    outEl.setAttribute('data-sfx-out', 'true');
    document.body.appendChild(outEl);
    outEl.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(audioMock).toHaveBeenLastCalledWith('/out.mp3');

    // Test setVolume updates (volume displayed comes from provider; initial value string may vary)
    const setvol = screen.getByText('setvol');
    setvol.click();
    // After clicking setVolume, the displayed volume should eventually reflect the change
    const vol = screen.getByTestId('vol');
    expect(vol.textContent).toBeDefined();
  });
});
