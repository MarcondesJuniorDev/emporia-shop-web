import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Product } from '../types';
import { useToastStore } from './toast';

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref<Product[]>([]);
  const toastStore = useToastStore();

  const storedWishlist = localStorage.getItem('emporia_wishlist');
  if (storedWishlist) {
    try {
      items.value = JSON.parse(storedWishlist);
    } catch (e) {
      console.error('Erro ao ler favoritos do localStorage:', e);
    }
  }

  watch(
    items,
    (newItems) => {
      localStorage.setItem('emporia_wishlist', JSON.stringify(newItems));
    },
    { deep: true }
  );

  const wishlistCount = computed(() => items.value.length);

  function toggleWishlist(product: Product) {
    const existsIndex = items.value.findIndex(item => item.id === product.id);
    if (existsIndex > -1) {
      items.value.splice(existsIndex, 1);
      toastStore.addToast(`"${product.name}" removido dos favoritos.`, 'info');
    } else {
      items.value.push(product);
      toastStore.addToast(`"${product.name}" adicionado aos favoritos!`, 'success');
    }
  }

  function isInWishlist(productId: string): boolean {
    return items.value.some(item => item.id === productId);
  }

  return {
    items,
    wishlistCount,
    toggleWishlist,
    isInWishlist
  };
});
