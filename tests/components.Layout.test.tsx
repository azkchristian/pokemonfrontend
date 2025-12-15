import { describe, it, expect } from 'vitest';
import { renderWithProviders } from './utils';

// AudioContext is provided by renderWithProviders (AudioProvider)

import Layout from '../src/components/Layout';

describe('Layout', () => {
  it('renders children', () => {
    const { getByText } = renderWithProviders(<Layout><div>child</div></Layout>);
    expect(getByText('child')).toBeTruthy();
  });
});
