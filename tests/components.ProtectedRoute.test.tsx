import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import ProtectedRoute from '../src/components/ProtectedRoute';

describe('ProtectedRoute', () => {
  it('renders children when provided', () => {
    // ensure auth exists so ProtectedRoute shows children
    localStorage.setItem('trainerId', '1');
    const { getByText } = renderWithProviders(
      <ProtectedRoute>
        <div>ok</div>
      </ProtectedRoute>,
      { route: '/' }
    );
    expect(getByText('ok')).toBeTruthy();
  });
});
