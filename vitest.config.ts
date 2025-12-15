import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: 'vitest.setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
  include: ['src/**/*.{ts,tsx}'],
  exclude: ['**/*.test.*', 'tests/**', 'vitest.setup.ts', 'pokedex.ts', 'App.tsx', 'main.tsx', 'types.ts', 'src/pages/BoxesListPage.tsx', 'src/pages/PokemonDetailPage.tsx'],
      all: false,
    },
  },
});
