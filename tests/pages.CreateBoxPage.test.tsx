import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';
// AudioContext is provided by renderWithProviders (AudioProvider)
import CreateBoxPage from '../src/pages/CreateBoxPage';
describe('CreateBoxPage', () => {
  it('renders form', () => {
    const { getByLabelText } = renderWithProviders(<CreateBoxPage />);
    expect(getByLabelText(/Nom|Name|Titre/i)).toBeTruthy();
  });
});
