<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useProductStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'

const productStore = useProductStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

onMounted(() => {
  productStore.fetchCategories()
  productStore.fetchProducts()
})

const categoriesWithFavorites = computed(() => {
  return [...productStore.categories, 'Favoritos']
})

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function clearFilters() {
  productStore.selectedCategory = 'Todos'
  productStore.searchQuery = ''
  productStore.priceRange = 2000
  productStore.sortBy = 'default'
}
</script>

<template>
  <div class="space-y-8 pb-16">
    <!-- HERO BANNER -->
    <section class="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-950 px-6 py-16 text-center sm:px-12 sm:py-20 lg:px-16 shadow-[0_0_50px_rgba(99,102,241,0.05)]">
      <!-- Glow background decoration -->
      <div class="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl"></div>
      <div class="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl"></div>

      <div class="relative mx-auto max-w-2xl">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
          Novidades de Outono-Inverno 2026
        </span>
        <h2 class="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          A Próxima Geração do <br />
          <span class="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Comércio Digital Premium
          </span>
        </h2>
        <p class="mt-4 text-base text-zinc-400 leading-relaxed sm:text-lg">
          Explore nossa curadoria exclusiva de gadgets tecnológicos avançados, vestuário minimalista e itens essenciais para o estilo de vida contemporâneo.
        </p>
        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <button
            @click="productStore.selectedCategory = 'Tech'"
            class="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg hover:bg-zinc-200 transition-all cursor-pointer"
          >
            Explorar Tech
          </button>
          <button
            @click="productStore.selectedCategory = 'Apparel'"
            class="rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800/80 transition-all cursor-pointer"
          >
            Ver Vestuário
          </button>
        </div>
      </div>
    </section>

    <!-- PRODUTOS & FILTROS -->
    <section class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h3 class="text-2xl font-bold text-white tracking-tight">Catálogo de Produtos</h3>
          <p class="text-sm text-zinc-500 mt-1">
            Exibindo {{ productStore.filteredProducts.length }} itens em <span class="text-indigo-400 font-medium">{{ productStore.selectedCategory }}</span>
          </p>
        </div>

        <!-- Filtros Rápidos (Visíveis em Desktop/Mobile) -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            v-for="cat in categoriesWithFavorites"
            :key="cat"
            @click="productStore.selectedCategory = cat"
            class="whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold rounded-full border transition cursor-pointer"
            :class="productStore.selectedCategory === cat
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/10'
              : 'bg-zinc-900/50 border-zinc-800/80 text-zinc-400 hover:text-white hover:border-zinc-700'"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Barra de Filtros Avançados e Ordenação -->
      <div class="flex flex-wrap items-center justify-between gap-4 bg-zinc-950/20 border border-zinc-900/80 p-4 rounded-2xl">
        <!-- Range de Preço -->
        <div class="flex items-center gap-3 flex-grow max-w-md min-w-[200px]">
          <span class="text-xs font-semibold text-zinc-400">Preço Máximo:</span>
          <input
            type="range"
            min="50"
            max="2000"
            step="50"
            v-model.number="productStore.priceRange"
            class="flex-1 accent-indigo-500 bg-zinc-900 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <span class="text-xs font-bold text-indigo-400 min-w-[70px] text-right">
            {{ formatCurrency(productStore.priceRange) }}
          </span>
        </div>

        <!-- Ordenação -->
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-zinc-400">Ordenar por:</span>
          <select
            v-model="productStore.sortBy"
            class="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer transition"
          >
            <option value="default">Relevância</option>
            <option value="price-asc">Menor Preço</option>
            <option value="price-desc">Maior Preço</option>
            <option value="rating">Melhor Avaliado</option>
          </select>
        </div>
      </div>

      <!-- SKELETON LOADING -->
      <div v-if="productStore.loading" class="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="i in 8" :key="i" class="group relative flex flex-col space-y-3 animate-pulse">
          <div class="aspect-square w-full rounded-2xl bg-zinc-900"></div>
          <div class="h-4 w-2/3 rounded bg-zinc-900"></div>
          <div class="h-3 w-1/2 rounded bg-zinc-900"></div>
          <div class="h-4 w-1/3 rounded bg-zinc-900"></div>
        </div>
      </div>

      <!-- EMPTY STATE -->
      <div v-else-if="productStore.filteredProducts.length === 0" class="text-center py-20 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/20 backdrop-blur-sm">
        <svg class="mx-auto h-12 w-12 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 class="mt-4 text-lg font-medium text-white">Nenhum produto encontrado</h3>
        <p class="mt-2 text-sm text-zinc-500 mb-6">
          {{ productStore.selectedCategory === 'Favoritos' ? 'Sua lista de desejos está vazia ou os favoritos estão fora da faixa de preço selecionada.' : 'Tente ajustar seus termos de busca, filtros ou mudar a categoria selecionada.' }}
        </p>
        <button
          @click="clearFilters"
          class="inline-flex items-center justify-center rounded-xl bg-zinc-800 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition cursor-pointer"
        >
          Limpar Filtros
        </button>
      </div>

      <!-- GRID DE PRODUTOS -->
      <div v-else class="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in">
        <div
          v-for="product in productStore.filteredProducts"
          :key="product.id"
          class="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40 p-4 transition-all duration-300 hover:border-zinc-800 hover:bg-zinc-900/20 hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]"
        >
          <!-- Imagem, Tag e Favoritos -->
          <div class="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-900">
            <span v-if="product.featured" class="absolute top-2 left-2 z-10 rounded-md bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white tracking-wider uppercase">
              Destaque
            </span>
            
            <!-- Favoritar -->
            <button
              @click.stop="wishlistStore.toggleWishlist(product)"
              class="absolute top-2 right-2 z-10 rounded-full bg-zinc-950/60 p-2 text-zinc-400 hover:text-rose-500 transition-all duration-200 cursor-pointer"
              :class="wishlistStore.isInWishlist(product.id) ? 'text-rose-500 hover:text-rose-600' : 'text-zinc-400 hover:text-white'"
              :title="wishlistStore.isInWishlist(product.id) ? 'Remover dos favoritos' : 'Favoritar'"
            >
              <svg class="h-4 w-4" :class="wishlistStore.isInWishlist(product.id) ? 'fill-current' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>

            <img
              :src="product.image"
              :alt="product.name"
              class="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </div>

          <!-- Metadados -->
          <div class="mt-4 flex flex-1 flex-col justify-between">
            <div>
              <span class="text-xs font-semibold uppercase tracking-wider text-indigo-400">{{ product.category }}</span>
              <router-link :to="`/product/${product.id}`" class="block mt-1">
                <h4 class="text-base font-semibold text-white group-hover:text-indigo-300 transition duration-150">
                  {{ product.name }}
                </h4>
              </router-link>
              
              <!-- Avaliação -->
              <div class="mt-2 flex items-center gap-1.5">
                <div class="flex items-center text-amber-500">
                  <svg class="h-4 w-4 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span class="text-xs font-bold text-zinc-300 ml-1">{{ product.rating.rate }}</span>
                </div>
                <span class="text-xs text-zinc-500">({{ product.rating.count }})</span>
              </div>

              <p class="mt-2 line-clamp-2 text-xs text-zinc-400">
                {{ product.description }}
              </p>
            </div>

            <!-- Preço e Botão Adicionar -->
            <div class="mt-6 flex items-center justify-between">
              <span class="text-lg font-black text-white">
                {{ formatCurrency(product.price) }}
              </span>
              <button
                @click="cartStore.addItem(product, 1, product.sizes?.[0], product.colors?.[0])"
                class="rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-300 hover:bg-indigo-600 hover:border-indigo-500 hover:text-white transition-all cursor-pointer"
                title="Adicionar ao Carrinho"
              >
                <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
