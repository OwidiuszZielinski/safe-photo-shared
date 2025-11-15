import { vi } from 'vitest';
import { config } from '@vue/test-utils';

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useRoute: () => ({
    path: '/',
    params: {},
    query: {},
  }),
}));

vi.mock('@/utils/keycloak', () => ({
  keycloak: {
    logout: vi.fn(),
  },
  getUserEmail: () => 'test@example.com',
}));

vi.mock('vue-sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

