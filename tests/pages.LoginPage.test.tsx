import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import LoginPage from '../src/pages/LoginPage';

describe('LoginPage', () => {
  it('renders login form', () => {
    const { getByLabelText } = renderWithProviders(<LoginPage />);
    expect(getByLabelText(/login|mot de passe|password/i)).toBeTruthy();
  });
});
