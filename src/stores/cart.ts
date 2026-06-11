import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { CartItem, Product } from '../types';

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([]);
  const isOpen = ref<boolean>(false);

  // Carrega o carrinho inicial do localStorage se existir
  const storedCart = localStorage.getItem('emporia_cart');
  if (storedCart) {
    try {
      items.value = JSON.parse(storedCart);
    } catch (e) {
      console.error('Erro ao ler carrinho do localStorage:', e);
    }
  }

  // Persiste alterações no localStorage
  watch(
    items,
    (newItems) => {
      localStorage.setItem('emporia_cart', JSON.stringify(newItems));
    },
    { deep: true }
  );

  const cartCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0);
  });

  const cartSubtotal = computed(() => {
    return items.value.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  });

  const shippingPrice = computed(() => {
    if (cartSubtotal.value === 0 || cartSubtotal.value >= 300) return 0;
    return 15.00; // Frete fixo de R$ 15,00 para compras abaixo de R$ 300
  });

  const cartTotal = computed(() => {
    return cartSubtotal.value + shippingPrice.value;
  });

  function addItem(product: Product, quantity = 1, size?: string, color?: string) {
    const existingItemIndex = items.value.findIndex(item => 
      item.product.id === product.id && 
      item.selectedSize === size && 
      item.selectedColor === color
    );

    if (existingItemIndex > -1) {
      const existingItem = items.value[existingItemIndex];
      if (existingItem) {
        const newQty = existingItem.quantity + quantity;
        if (newQty <= product.stock) {
          existingItem.quantity = newQty;
        }
      }
    } else {
      items.value.push({
        product,
        quantity,
        selectedSize: size,
        selectedColor: color
      });
    }
    
    // Abre o carrinho lateral automaticamente ao adicionar um produto
    isOpen.value = true;
  }

  function removeItem(productId: string, size?: string, color?: string) {
    items.value = items.value.filter(item => 
      !(item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color)
    );
  }

  function updateQuantity(productId: string, quantity: number, size?: string, color?: string) {
    const item = items.value.find(item => 
      item.product.id === productId && 
      item.selectedSize === size && 
      item.selectedColor === color
    );

    if (item) {
      if (quantity <= 0) {
        removeItem(productId, size, color);
      } else if (quantity <= item.product.stock) {
        item.quantity = quantity;
      }
    }
  }

  function clearCart() {
    items.value = [];
  }

  function toggleCart() {
    isOpen.value = !isOpen.value;
  }

  return {
    items,
    isOpen,
    cartCount,
    cartSubtotal,
    shippingPrice,
    cartTotal,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    toggleCart
  };
});
