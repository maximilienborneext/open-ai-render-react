import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Nettoyage après chaque test
afterEach(() => {
  cleanup();
});

// Mock des variables d'environnement
vi.stubEnv('VITE_OPENAI_API_KEY', 'test-api-key');
vi.stubEnv('VITE_OPENAI_MODEL', 'gpt-4o-mini');
