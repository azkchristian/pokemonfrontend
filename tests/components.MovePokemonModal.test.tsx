import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders } from './utils';
import { screen, fireEvent, waitFor } from '@testing-library/react';

// AudioContext is provided by renderWithProviders (AudioProvider)
vi.mock('../src/api/api', () => ({
  default: { get: vi.fn(() => Promise.resolve({ data: [] })), patch: vi.fn(() => Promise.resolve({})), },
}));

import api from '../src/api/api';
import MovePokemonModal from '../src/components/MovePokemonModal';

describe('MovePokemonModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Ensure trainerId exists so fetchBoxes runs in the component
    localStorage.setItem('trainerId', '1');
  });

  it('renders when open', () => {
    const { getByText } = renderWithProviders(<MovePokemonModal isOpen={true} onClose={() => {}} sourcePokemons={[]} sourceBoxId={1} />);
    expect(getByText(/Déplacer un Pokémon/i)).toBeTruthy();
  });

  it('fetches boxes and moves a pokemon successfully', async () => {
    const mockedGet = vi.mocked(api.get);
    const mockedPatch = vi.mocked(api.patch);
    mockedGet.mockResolvedValue({
      data: [{ id: 1, name: 'Box A' }, { id: 2, name: 'Box B' }],
    } as Awaited<ReturnType<typeof api.get>>);
    mockedPatch.mockResolvedValue({} as Awaited<ReturnType<typeof api.patch>>);

    const onMoved = vi.fn();
    const onClose = vi.fn();

    renderWithProviders(
      <MovePokemonModal
        isOpen={true}
        onClose={onClose}
        sourcePokemons={[{ id: 10, name: 'Pikachu', species: 'Pikachu', level: 5, genderTypeCode: 'MALE', isShiny: false, size: 1, weight: 10 }]}
        sourceBoxId={1}
        onMoved={onMoved}
      />
    );

    // Wait for box name to appear
    expect(await screen.findByText(/Box B/)).toBeTruthy();

    // There should be a button 'Déplacer ici' for Box B (Box A is the source and shows 'Déjà ici')
    const moveButton = screen.getByText('Déplacer ici');
    fireEvent.click(moveButton);

    await waitFor(() => {
      expect(mockedPatch).toHaveBeenCalledWith('/pokemons/10', { boxId: 2 });
      expect(onMoved).toHaveBeenCalledWith(10);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('shows an error when move fails', async () => {
    const mockedGet = vi.mocked(api.get);
    const mockedPatch = vi.mocked(api.patch);
    mockedGet.mockResolvedValue({
      data: [{ id: 3, name: 'Box C' }],
    } as Awaited<ReturnType<typeof api.get>>);
    const error = new Error('Erreur côté serveur') as Error & {
      isAxiosError: boolean;
      response: { data: { message: string } };
    };
    error.isAxiosError = true;
    error.response = { data: { message: 'Erreur côté serveur' } };
    mockedPatch.mockRejectedValue(error);

    renderWithProviders(
      <MovePokemonModal
        isOpen={true}
        onClose={() => {}}
        sourcePokemons={[{ id: 20, name: 'Bulbasaur', species: 'Bulbasaur', level: 3, genderTypeCode: 'MALE', isShiny: false, size: 1, weight: 10 }]}
        sourceBoxId={99}
      />
    );

    // Wait for the box to be rendered
    expect(await screen.findByText(/Box C/)).toBeTruthy();

    const moveButton = screen.getByText('Déplacer ici');
    fireEvent.click(moveButton);

    // Expect an alert with the error message
    expect(await screen.findByRole('alert')).toHaveTextContent(/Erreur côté serveur/);
  });
});
