<script setup lang="ts">
import { ref } from 'vue'
import { useCartStore } from '../stores/cart'
import { useRouter } from 'vue-router'

const cartStore = useCartStore()
const router = useRouter()

const promoCode = ref('')
const showPromoInput = ref(false)

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function applyPromo() {
  if (promoCode.value.trim()) {
    cartStore.applyCoupon(promoCode.value)
    promoCode.value = ''
  }
}

function handleCheckout() {
  cartStore.isOpen = false
  router.push('/checkout')
}
</script>

<template>
  <!-- Backdrop -->
  <div
    v-if="cartStore.isOpen"
    @click="cartStore.isOpen = false"
    class="fixed inset-0 z-50 bg-zinc-950/70 backdrop-blur-xs transition-opacity duration-300"
  ></div>

  <!-- Drawer Container -->
  <div
    class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-zinc-950 border-l border-zinc-900 shadow-2xl transition-transform duration-300 ease-in-out"
    :class="cartStore.isOpen ? 'translate-x-0' : 'translate-x-full'"
  >
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-zinc-900 px-4 py-5 sm:px-6">
      <h2 class="text-lg font-bold text-white tracking-tight flex items-center gap-2">
        <svg class="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        Seu Carrinho
      </h2>
      <button
        @click="cartStore.isOpen = false"
        class="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white transition cursor-pointer"
      >
        <span class="sr-only">Fechar</span>
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Lista de Itens -->
    <div class="flex-1 overflow-y-auto px-4 py-6 sm:px-6 scrollbar-thin scrollbar-thumb-zinc-800">
      <div v-if="cartStore.items.length === 0" class="flex h-full flex-col items-center justify-center text-center">
        <div class="rounded-full bg-zinc-900/50 p-4 border border-zinc-800/80 text-zinc-600 mb-4">
          <svg class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h3 class="text-base font-semibold text-white">Carrinho Vazio</h3>
        <p class="mt-2 text-sm text-zinc-500 max-w-xs">Você ainda não adicionou produtos ao seu carrinho.</p>
        <button
          @click="cartStore.isOpen = false"
          class="mt-6 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition cursor-pointer"
        >
          Continuar Comprando
        </button>
      </div>

      <div v-else class="space-y-6">
        <div
          v-for="item in cartStore.items"
          :key="`${item.product.id}-${item.selectedSize}-${item.selectedColor}`"
          class="flex items-center gap-4 border-b border-zinc-900 pb-6 last:border-0 last:pb-0"
        >
          <!-- Imagem -->
          <div class="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-zinc-900 border border-zinc-900">
            <img
              :src="item.product.image"
              :alt="item.product.name"
              class="h-full w-full object-cover object-center"
            />
          </div>

          <!-- Informações -->
          <div class="flex flex-1 flex-col">
            <div>
              <div class="flex justify-between text-sm font-semibold text-white">
                <h4 class="line-clamp-1 hover:text-indigo-400 transition">
                  <router-link :to="`/product/${item.product.id}`" @click="cartStore.isOpen = false">
                    {{ item.product.name }}
                  </router-link>
                </h4>
                <p class="ml-4">{{ formatCurrency(item.product.price * item.quantity) }}</p>
              </div>
              <p class="mt-1 text-xs text-zinc-500">
                <span v-if="item.selectedColor">Cor: {{ item.selectedColor }}</span>
                <span v-if="item.selectedColor && item.selectedSize" class="mx-1.5">•</span>
                <span v-if="item.selectedSize">Tamanho: {{ item.selectedSize }}</span>
              </p>
            </div>

            <!-- Controles de Quantidade -->
            <div class="mt-4 flex items-center justify-between">
              <div class="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/40">
                <button
                  @click="cartStore.updateQuantity(item.product.id, item.quantity - 1, item.selectedSize, item.selectedColor)"
                  class="p-1.5 text-zinc-400 hover:text-white transition cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4" />
                  </svg>
                </button>
                <span class="px-2.5 text-xs font-bold text-white min-w-4 text-center">
                  {{ item.quantity }}
                </span>
                <button
                  @click="cartStore.updateQuantity(item.product.id, item.quantity + 1, item.selectedSize, item.selectedColor)"
                  class="p-1.5 text-zinc-400 hover:text-white transition cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              <!-- Remover -->
              <button
                @click="cartStore.removeItem(item.product.id, item.selectedSize, item.selectedColor)"
                class="text-xs font-semibold text-zinc-500 hover:text-rose-400 transition cursor-pointer"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Rodapé com Preços -->
    <div v-if="cartStore.items.length > 0" class="border-t border-zinc-900 bg-zinc-950/80 px-4 py-6 sm:px-6 space-y-4">
      <div class="space-y-1.5 text-sm text-zinc-400">
        <div class="flex justify-between">
          <span>Subtotal</span>
          <span class="text-white font-medium">{{ formatCurrency(cartStore.cartSubtotal) }}</span>
        </div>
        
        <!-- Desconto do Cupom -->
        <div v-if="cartStore.appliedCoupon" class="flex justify-between text-emerald-400 font-medium">
          <span class="flex items-center gap-1">
            Cupom ({{ cartStore.appliedCoupon.code }})
            <button @click="cartStore.removeCoupon()" class="text-[10px] text-zinc-500 hover:text-rose-400 cursor-pointer underline">Remover</button>
          </span>
          <span>- {{ formatCurrency(cartStore.couponDiscount) }}</span>
        </div>

        <div class="flex justify-between">
          <span>Frete</span>
          <span v-if="cartStore.shippingPrice === 0" class="text-emerald-400 font-semibold uppercase text-xs tracking-wider">Grátis</span>
          <span v-else class="text-white font-medium">{{ formatCurrency(cartStore.shippingPrice) }}</span>
        </div>
        <p v-if="cartStore.shippingPrice > 0" class="text-[10px] text-zinc-500 text-right">
          Adicione mais {{ formatCurrency(300 - cartStore.cartSubtotal) }} para ganhar Frete Grátis!
        </p>
      </div>

      <!-- Formulário de Cupom de Desconto -->
      <div class="border-t border-zinc-900 pt-3">
        <button 
          v-if="!showPromoInput && !cartStore.appliedCoupon"
          @click="showPromoInput = true"
          class="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition cursor-pointer flex items-center gap-1"
        >
          Possui cupom de desconto?
        </button>
        
        <div v-if="showPromoInput && !cartStore.appliedCoupon" class="space-y-2">
          <div class="flex gap-2">
            <input
              type="text"
              v-model="promoCode"
              placeholder="Código do cupom (ex: EMPORIA10)"
              class="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              @keyup.enter="applyPromo"
            />
            <button
              @click="applyPromo"
              class="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer"
            >
              Aplicar
            </button>
          </div>
          <p class="text-[9px] text-zinc-500">Dica: use EMPORIA10 (10% off), SUPER50 (R$50 off) ou FRETEGRATIS.</p>
        </div>
      </div>

      <div class="border-t border-zinc-900 pt-4 flex justify-between text-base font-bold text-white">
        <span>Total Estimado</span>
        <span class="text-lg text-indigo-400">{{ formatCurrency(cartStore.cartTotal) }}</span>
      </div>

      <div class="pt-2">
        <button
          @click="handleCheckout"
          class="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/10 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
        >
          Finalizar Compra
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
