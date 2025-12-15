import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)
vi.mock('../src/api/api', () => ({ default: { get: vi.fn(() => Promise.resolve({ data: [] })) } }));

import BoxesListPage from '../src/pages/BoxesListPage';

describe('BoxesListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', async () => {
    const { findByText } = renderWithProviders(<BoxesListPage />);
    // assert a specific button exists
    expect(await findByText('Nouvelle boîte')).toBeTruthy();
  });
});
