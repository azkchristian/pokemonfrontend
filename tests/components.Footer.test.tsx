import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import Footer from '../src/components/Footer';

describe('Footer', () => {
  it('renders without crashing', () => {
    const { container } = renderWithProviders(<Footer />);
    expect(container).toBeTruthy();
  });
});
