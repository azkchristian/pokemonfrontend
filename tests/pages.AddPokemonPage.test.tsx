import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import AddPokemonPage from '../src/pages/AddPokemonPage';

describe('AddPokemonPage', () => {
  it('renders form', () => {
    const { getByLabelText } = renderWithProviders(<AddPokemonPage />);
    // assert a specific field exists
    expect(getByLabelText(/Nom/i)).toBeTruthy();
  });
});
