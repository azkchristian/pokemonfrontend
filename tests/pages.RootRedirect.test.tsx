import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';
// AudioContext is provided by renderWithProviders (AudioProvider)
import RootRedirect from '../src/pages/RootRedirect';
describe('RootRedirect', () => {
  it('renders', () => {
    const { container } = renderWithProviders(<RootRedirect />);
    expect(container).toBeTruthy();
  });
});
