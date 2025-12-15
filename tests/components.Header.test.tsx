import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import Header from '../src/components/Header';

describe('Header', () => {
  it('renders', () => {
    const { getByText } = renderWithProviders(<Header />);
    // header contains a logo or app title in most builds
    expect(getByText(/Pokémon|poke|pokedex|PokéPC|Pokepc/i)).toBeTruthy();
  });
});
