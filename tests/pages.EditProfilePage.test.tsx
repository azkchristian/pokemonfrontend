import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';
// AudioContext is provided by renderWithProviders (AudioProvider)
import EditProfilePage from '../src/pages/EditProfilePage';
describe('EditProfilePage', () => {
  it('renders', () => {
    const { container } = renderWithProviders(<EditProfilePage />);
    expect(container).toBeTruthy();
  });
});
