import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';
// AudioContext is provided by renderWithProviders (AudioProvider)
import CreateTradePage from '../src/pages/CreateTradePage';
describe('CreateTradePage', () => {
  it('renders', () => {
    const { container } = renderWithProviders(<CreateTradePage />);
    expect(container).toBeTruthy();
  });
});
