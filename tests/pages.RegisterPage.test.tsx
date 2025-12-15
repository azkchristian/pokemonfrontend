import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';
// AudioContext is provided by renderWithProviders (AudioProvider)
import RegisterPage from '../src/pages/RegisterPage';
describe('RegisterPage', () => {
  it('renders', () => {
    const { container } = renderWithProviders(<RegisterPage />);
    expect(container).toBeTruthy();
  });
});
