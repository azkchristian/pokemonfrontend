import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../src/context/AuthContext';
import SearchPokemonsPage from '../src/pages/SearchPokemonsPage';

const getMock = vi.fn().mockResolvedValue({ data: [
  { id: 1, trainerId: 2, species: 'Pikachu', name: 'Pika', level: 10, genderTypeCode: 'NOT_DEFINED', isShiny: false },
] });

vi.mock('../src/api/api', () => ({
  default: { get: (...args: Parameters<typeof getMock>) => getMock(...args) }
}));

beforeEach(()=>{
  localStorage.setItem('trainerId', '1');
  getMock.mockClear();
});

describe('SearchPokemonsPage', () => {
  it('loads list and paginates', async () => {
    render(
      <MemoryRouter initialEntries={['/search/pokemons']}>
        <AuthProvider>
          <Routes>
            <Route path="/search/pokemons" element={<SearchPokemonsPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /Chercher un Pokémon/i })).toBeTruthy();
    expect(await screen.findByText(/Pika \(Pikachu\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Suivants/i }));
    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(2));
  });
});
