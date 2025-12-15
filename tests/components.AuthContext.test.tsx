import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders } from './utils';
import { screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../src/api/api', () => ({ default: { post: vi.fn() } }));
import api from '../src/api/api';
import { useAuth } from '../src/hooks/useAuth';

function Consumer() {
  const { trainerId, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="trainer">{String(trainerId)}</span>
      <button onClick={() => void login('u', 'p')}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('login sets localStorage and trainerId', async () => {
    const mockedPost = vi.mocked(api.post);
    mockedPost.mockResolvedValue({
      data: { accessToken: 'tok', trainerId: 123 },
    } as Awaited<ReturnType<typeof api.post>>);

    renderWithProviders(<Consumer />);

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(localStorage.getItem('accessToken')).toBe('tok'));
    expect(localStorage.getItem('trainerId')).toBe('123');
    expect(screen.getByTestId('trainer').textContent).toBe('123');
  });

  it('logout clears localStorage and trainerId', async () => {
    // pre-seed localStorage and re-render consumer
    localStorage.setItem('trainerId', '77');
    localStorage.setItem('accessToken', 'x');

    renderWithProviders(<Consumer />);

    expect(screen.getByTestId('trainer').textContent).toBe('77');
    fireEvent.click(screen.getByText('logout'));

    await waitFor(() => expect(localStorage.getItem('trainerId')).toBeNull());
    expect(screen.getByTestId('trainer').textContent).toBe('null');
  });
});
