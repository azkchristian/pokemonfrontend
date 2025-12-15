import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { AudioProvider } from '../src/context/AudioContext';

export function renderWithProviders(ui: ReactNode, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <AudioProvider>{ui}</AudioProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

export default renderWithProviders;
