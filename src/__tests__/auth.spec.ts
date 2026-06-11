import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '../stores/auth';
import type { User, Order } from '../types';

// Mock do módulo de serviço da API para não realizar requisições reais
vi.mock('../services/api', () => {
  return {
    api: {
      login: vi.fn<(email: string, password: string) => Promise<{ user: User; token: string }>>().mockImplementation(async (email: string) => {
        return {
          user: { id: '123', name: 'Marcondes Júnior', email },
          token: 'test-token'
        };
      }),
      register: vi.fn<(name: string, email: string, password: string) => Promise<{ user: User; token: string }>>().mockImplementation(async (name: string, email: string) => {
        return {
          user: { id: '123', name, email },
          token: 'test-token'
        };
      }),
      logout: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      getOrders: vi.fn<() => Promise<Order[]>>().mockResolvedValue([])
    }
  };
});

describe('Auth Store', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('deve inicializar com valores nulos quando VITE_MOCK_ENABLED for false', () => {
    const authStore = useAuthStore();
    expect(authStore.isAuthenticated).toBe(false);
    expect(authStore.user).toBeNull();
  });

  it('deve realizar login e definir o usuário', async () => {
    const authStore = useAuthStore();
    await authStore.login('marcondes@emporia.com', 'password123');

    expect(authStore.isAuthenticated).toBe(true);
    expect(authStore.user).toEqual({
      id: '123',
      name: 'Marcondes Júnior',
      email: 'marcondes@emporia.com'
    });
    expect(localStorage.getItem('emporia_token')).toBe('test-token');
  });

  it('deve realizar cadastro e definir o usuário', async () => {
    const authStore = useAuthStore();
    await authStore.register('Marcondes Júnior', 'marcondes@emporia.com', 'password123');

    expect(authStore.isAuthenticated).toBe(true);
    expect(authStore.user).toEqual({
      id: '123',
      name: 'Marcondes Júnior',
      email: 'marcondes@emporia.com'
    });
    expect(localStorage.getItem('emporia_token')).toBe('test-token');
  });

  it('deve limpar dados no logout', async () => {
    const authStore = useAuthStore();
    await authStore.login('marcondes@emporia.com', 'password123');
    await authStore.logout();

    expect(authStore.isAuthenticated).toBe(false);
    expect(authStore.user).toBeNull();
    expect(localStorage.getItem('emporia_token')).toBeNull();
  });
});
