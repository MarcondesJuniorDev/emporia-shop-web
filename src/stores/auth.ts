import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, Order } from '../types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>({
    id: 'usr-1',
    name: 'Marcondes Júnior',
    email: 'marcondes@emporia.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'
  });
  
  const orders = ref<Order[]>([]);
  
  const isAuthenticated = computed(() => user.value !== null);

  function login(email: string, name: string) {
    user.value = {
      id: `usr-${Math.floor(Math.random() * 1000)}`,
      name,
      email,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'
    };
  }

  function logout() {
    user.value = null;
    orders.value = [];
  }

  function addOrder(order: Order) {
    orders.value.unshift(order);
  }

  return {
    user,
    orders,
    isAuthenticated,
    login,
    logout,
    addOrder
  };
});
