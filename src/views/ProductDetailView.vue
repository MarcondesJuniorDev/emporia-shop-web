<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '../stores/products'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const cartStore = useCartStore()

const selectedColor = ref<string>('')
const selectedSize = ref<string>('')
const quantity = ref<number>(1)

onMounted(async () => {
  const productId = route.params.id as string
  await productStore.fetchProductById(productId)
  
  if (productStore.currentProduct) {
    // Inicializa variantes padrões
    if (productStore.currentProduct.colors && productStore.currentProduct.colors.length > 0) {
      selectedColor.value = productStore.currentProduct.colors[0] || ''
    }
    if (productStore.currentProduct.sizes && productStore.currentProduct.sizes.length > 0) {
      selectedSize.value = productStore.currentProduct.sizes[0] || ''
    }
  }
})

const product = computed(() => productStore.currentProduct)

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function decreaseQty() {
  if (quantity.value > 1) {
    quantity.value--
  }
}

function increaseQty() {
  if (product.value && quantity.value < product.value.stock) {
    quantity.value++
  }
}

function addToCart() {
  if (product.value) {
    cartStore.addItem(
      product.value,
      quantity.value,
      selectedSize.value || undefined,
      selectedColor.value || undefined
    )
  }
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="pb-16 pt-4">
    <!-- Botão Voltar -->
    <button
      @click="goBack"
      class="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white mb-8 transition cursor-pointer"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Voltar para o catálogo
    </button>

    <!-- LOADING SKELETON -->
    <div v-if="productStore.loadingDetail" class="grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
      <div class="aspect-square w-full rounded-2xl bg-zinc-900"></div>
      <div class="space-y-6 py-4">
        <div class="h-4 w-1/4 rounded bg-zinc-900"></div>
        <div class="h-8 w-3/4 rounded bg-zinc-900"></div>
        <div class="h-4 w-1/3 rounded bg-zinc-900"></div>
        <div class="h-24 w-full rounded bg-zinc-900"></div>
        <div class="h-8 w-1/2 rounded bg-zinc-900"></div>
        <div class="h-12 w-full rounded bg-zinc-900"></div>
      </div>
    </div>

    <!-- ERROR STATE: PRODUTO NÃO ENCONTRADO -->
    <div v-else-if="!product" class="text-center py-20 border border-zinc-800 rounded-2xl bg-zinc-950/20">
      <svg class="mx-auto h-12 w-12 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <h3 class="mt-4 text-lg font-medium text-white">Produto não encontrado</h3>
      <p class="mt-2 text-sm text-zinc-500">Este item pode ter sido removido ou o ID informado é inválido.</p>
      <button
        @click="router.push('/')"
        class="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
      >
        Ir para a Home
      </button>
    </div>

    <!-- DETALHE DO PRODUTO -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-12">
      <!-- Coluna da Esquerda: Imagem -->
      <div class="relative overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40 p-2 shadow-2xl flex items-center justify-center aspect-square max-h-[550px]">
        <img
          :src="product.image"
          :alt="product.name"
          class="h-full w-full object-cover rounded-xl transition-transform duration-500 hover:scale-105"
        />
        <span v-if="product.featured" class="absolute top-4 left-4 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white tracking-wider uppercase">
          Destaque
        </span>
      </div>

      <!-- Coluna da Direita: Informações & Compra -->
      <div class="flex flex-col justify-between py-2">
        <div class="space-y-6">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-indigo-400">{{ product.category }}</span>
            <h1 class="text-3xl font-extrabold tracking-tight text-white mt-1 sm:text-4xl">
              {{ product.name }}
            </h1>
            
            <!-- Avaliação -->
            <div class="mt-3 flex items-center gap-2">
              <div class="flex items-center text-amber-500">
                <svg v-for="star in 5" :key="star" class="h-4.5 w-4.5" :class="star <= Math.round(product.rating.rate) ? 'fill-current' : 'text-zinc-700'" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <span class="text-sm font-bold text-zinc-300">{{ product.rating.rate }}</span>
              <span class="text-zinc-600">•</span>
              <span class="text-sm text-zinc-500">{{ product.rating.count }} avaliações de clientes</span>
            </div>
          </div>

          <!-- Preço -->
          <div class="border-y border-zinc-900 py-4">
            <span class="text-3xl font-black text-white">
              {{ formatCurrency(product.price) }}
            </span>
            <p class="text-xs text-zinc-500 mt-1">Disponível para parcelamento em até 10x sem juros de {{ formatCurrency(product.price / 10) }}.</p>
          </div>

          <!-- Descrição -->
          <p class="text-sm text-zinc-400 leading-relaxed">
            {{ product.description }}
          </p>

          <!-- Seletor de Cores -->
          <div v-if="product.colors && product.colors.length > 0" class="space-y-3">
            <h4 class="text-sm font-semibold text-zinc-300">Selecione a Cor: <span class="text-white">{{ selectedColor }}</span></h4>
            <div class="flex items-center gap-3">
              <button
                v-for="color in product.colors"
                :key="color"
                @click="selectedColor = color"
                class="relative h-8 px-3 rounded-lg border text-xs font-semibold tracking-wide transition cursor-pointer"
                :class="selectedColor === color
                  ? 'bg-zinc-800 border-indigo-500 text-white shadow-md'
                  : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'"
              >
                {{ color }}
              </button>
            </div>
          </div>

          <!-- Seletor de Tamanhos -->
          <div v-if="product.sizes && product.sizes.length > 0" class="space-y-3">
            <h4 class="text-sm font-semibold text-zinc-300">Selecione o Tamanho: <span class="text-indigo-400 font-bold">{{ selectedSize }}</span></h4>
            <div class="flex items-center gap-3">
              <button
                v-for="size in product.sizes"
                :key="size"
                @click="selectedSize = size"
                class="flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-bold transition cursor-pointer"
                :class="selectedSize === size
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                  : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'"
              >
                {{ size }}
              </button>
            </div>
          </div>
        </div>

        <div class="mt-8 space-y-6">
          <!-- Estoque e Controles -->
          <div class="flex flex-col gap-4">
            <div class="flex items-center justify-between text-xs">
              <span class="text-zinc-500">Estoque Disponível</span>
              <span 
                class="font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                :class="product.stock <= 5 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'"
              >
                {{ product.stock <= 5 ? `Apenas ${product.stock} restantes` : `${product.stock} unidades` }}
              </span>
            </div>

            <div class="flex items-center gap-4">
              <!-- Seletor de Quantidade -->
              <div class="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/50">
                <button
                  @click="decreaseQty"
                  class="p-3 text-zinc-400 hover:text-white transition cursor-pointer"
                  :disabled="quantity <= 1"
                  aria-label="Diminuir"
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4" />
                  </svg>
                </button>
                <span class="px-4 text-sm font-bold text-white min-w-8 text-center">
                  {{ quantity }}
                </span>
                <button
                  @click="increaseQty"
                  class="p-3 text-zinc-400 hover:text-white transition cursor-pointer"
                  :disabled="quantity >= product.stock"
                  aria-label="Aumentar"
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              <!-- Botão Adicionar ao Carrinho -->
              <button
                @click="addToCart"
                class="flex-1 flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/15 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
              >
                <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Adicionar ao Carrinho
              </button>
            </div>
          </div>

          <!-- Badges de Vantagens -->
          <div class="grid grid-cols-3 gap-4 border-t border-zinc-900 pt-6 text-center text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
            <div class="flex flex-col items-center gap-1.5">
              <svg class="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 13l4 4L19 7" />
              </svg>
              <span>Frete Grátis <br /> acima R$300</span>
            </div>
            <div class="flex flex-col items-center gap-1.5 border-x border-zinc-900">
              <svg class="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>100% Seguro <br /> checkout</span>
            </div>
            <div class="flex flex-col items-center gap-1.5">
              <svg class="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.2" />
              </svg>
              <span>Troca Grátis <br /> em 30 dias</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>
