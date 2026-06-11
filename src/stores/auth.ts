import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, Order } from '../types';
import { api } from '../services/api';

const isMock = import.meta.env.VITE_MOCK_ENABLED !== 'false';

export const useAuthStore = defineStore('auth', () => {
  // Se for mock, inicializa com o usuário de demonstração, caso contrário começa nulo
  const user = ref<User | null>(
    isMock
      ? {
          id: 'usr-1',
          name: 'Marcondes Júnior',
          email: 'marcondes@emporia.com',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'
        }
      : null
  );
  
  const orders = ref<Order[]>([]);
  const loading = ref(false);
  
  const isAuthenticated = computed(() => user.value !== null);

  async function login(email: string, password: string) {
    loading.value = true;
    try {
      const res = await api.login(email, password);
      user.value = res.user;
      localStorage.setItem('emporia_token', res.token);
      
      if (!isMock) {
        await fetchOrders();
      }
    } catch (error) {
      console.error('Erro de login:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function register(name: string, email: string, password: string) {
    loading.value = true;
    try {
      const res = await api.register(name, email, password);
      user.value = res.user;
      localStorage.setItem('emporia_token', res.token);
      
      if (!isMock) {
        await fetchOrders();
      }
    } catch (error) {
      console.error('Erro de registro:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      await api.logout();
    } catch (e) {
      console.warn(e);
    }
    user.value = null;
    orders.value = [];
    localStorage.removeItem('emporia_token');
  }

  async function fetchOrders() {
    if (isMock) return;
    try {
      orders.value = await api.getOrders();
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
    }
  }

  function addOrder(order: Order) {
    orders.value.unshift(order);
  }

  async function initAuth() {
    if (isMock) return;
    const token = localStorage.getItem('emporia_token');
    if (token) {
      try {
        user.value = await api.getMe();
        await fetchOrders();
      } catch (e) {
        console.warn('Sessão expirada ou inválida:', e);
        await logout();
      }
    }
  }

  return {
    user,
    orders,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    fetchOrders,
    addOrder,
    initAuth
  };
});
