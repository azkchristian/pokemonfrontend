import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)
vi.mock('../src/api/api', () => ({ default: { get: vi.fn(() => Promise.resolve({ data: { id: 1, name: 'Pikachu' } })), } }));

import PokemonDetailPage from '../src/pages/PokemonDetailPage';

describe('PokemonDetailPage', () => {
  it('renders basic info', async () => {
    const { findByRole } = renderWithProviders(<PokemonDetailPage />);
    // title should include the Pokemon name
    expect(await findByRole('heading', { name: /Pikachu/i })).toBeTruthy();
  });
});
