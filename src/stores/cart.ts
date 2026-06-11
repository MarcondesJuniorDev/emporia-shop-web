import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { CartItem, Product } from '../types';
import { useToastStore } from './toast';

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([]);
  const isOpen = ref<boolean>(false);
  const appliedCoupon = ref<Coupon | null>(null);
  const couponError = ref<string>('');
  
  const toastStore = useToastStore();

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
    if (cartSubtotal.value === 0) return 0;
    if (appliedCoupon.value?.type === 'shipping') return 0;
    if (cartSubtotal.value >= 300) return 0;
    return 15.00; // Frete fixo de R$ 15,00
  });

  const couponDiscount = computed(() => {
    if (!appliedCoupon.value) return 0;
    if (appliedCoupon.value.type === 'percent') {
      return cartSubtotal.value * (appliedCoupon.value.value / 100);
    }
    if (appliedCoupon.value.type === 'fixed') {
      return Math.min(cartSubtotal.value, appliedCoupon.value.value);
    }
    return 0;
  });

  const cartTotal = computed(() => {
    return Math.max(0, cartSubtotal.value - couponDiscount.value + shippingPrice.value);
  });

  function applyCoupon(code: string) {
    couponError.value = '';
    const cleanCode = code.trim().toUpperCase();

    if (cleanCode === 'EMPORIA10') {
      appliedCoupon.value = { code: 'EMPORIA10', type: 'percent', value: 10 };
      toastStore.addToast('Cupom EMPORIA10 aplicado! 10% de desconto.', 'success');
    } else if (cleanCode === 'SUPER50') {
      if (cartSubtotal.value >= 150) {
        appliedCoupon.value = { code: 'SUPER50', type: 'fixed', value: 50 };
        toastStore.addToast('Cupom SUPER50 aplicado! R$ 50,00 de desconto.', 'success');
      } else {
        couponError.value = 'Cupom SUPER50 requer compra mínima de R$ 150,00.';
        toastStore.addToast(couponError.value, 'error');
      }
    } else if (cleanCode === 'FRETEGRATIS') {
      appliedCoupon.value = { code: 'FRETEGRATIS', type: 'shipping', value: 0 };
      toastStore.addToast('Cupom FRETEGRATIS aplicado! Frete grátis liberado.', 'success');
    } else {
      couponError.value = 'Cupom inválido ou expirado.';
      toastStore.addToast(couponError.value, 'error');
    }
  }

  function removeCoupon() {
    appliedCoupon.value = null;
    couponError.value = '';
    toastStore.addToast('Cupom de desconto removido.', 'info');
  }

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
          toastStore.addToast(`Quantidade atualizada: ${newQty}x "${product.name}"!`, 'success');
        } else {
          toastStore.addToast(`Limite de estoque atingido para "${product.name}".`, 'warning');
        }
      }
    } else {
      items.value.push({
        product,
        quantity,
        selectedSize: size,
        selectedColor: color
      });
      toastStore.addToast(`Adicionado ${quantity}x "${product.name}" ao carrinho!`, 'success');
    }
    
    // Abre o carrinho lateral automaticamente ao adicionar um produto
    isOpen.value = true;
  }

  function removeItem(productId: string, size?: string, color?: string) {
    const item = items.value.find(item => 
      item.product.id === productId && 
      item.selectedSize === size && 
      item.selectedColor === color
    );
    
    if (item) {
      items.value = items.value.filter(i => i !== item);
      toastStore.addToast(`"${item.product.name}" removido do carrinho.`, 'info');
    }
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
      } else {
        toastStore.addToast(`Estoque máximo atingido (${item.product.stock} un.).`, 'warning');
      }
    }
  }

  function clearCart() {
    items.value = [];
    appliedCoupon.value = null;
  }

  function toggleCart() {
    isOpen.value = !isOpen.value;
  }

  return {
    items,
    isOpen,
    appliedCoupon,
    couponError,
    couponDiscount,
    cartCount,
    cartSubtotal,
    shippingPrice,
    cartTotal,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    toggleCart,
    applyCoupon,
    removeCoupon
  };
});
