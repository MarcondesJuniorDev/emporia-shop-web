<script setup lang="ts">
import { useCartStore } from '../stores/cart'
import { useProductStore } from '../stores/products'
import { useAuthStore } from '../stores/auth'
import { useWishlistStore } from '../stores/wishlist'
import { useRouter, useRoute } from 'vue-router'
import { ref } from 'vue'

const cartStore = useCartStore()
const productStore = useProductStore()
const authStore = useAuthStore()
const wishlistStore = useWishlistStore()
const router = useRouter()
const route = useRoute()

const isMobileMenuOpen = ref(false)

function navigateHome(category = 'Todos') {
  productStore.selectedCategory = category
  productStore.searchQuery = ''
  if (route.path !== '/') {
    router.push('/')
  }
  isMobileMenuOpen.value = false
}

function handleSearch(e: Event) {
  const target = e.target as HTMLInputElement
  productStore.searchQuery = target.value
  if (route.path !== '/') {
    router.push('/')
  }
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/85 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
      
      <!-- LOGO -->
      <div class="flex items-center gap-8">
        <button 
          @click="navigateHome('Todos')" 
          class="flex items-center gap-2 text-2xl font-black tracking-tight text-white hover:opacity-90 transition cursor-pointer"
        >
          <span class="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">EMPORIA</span>
        </button>

        <!-- Categories Desktop -->
        <nav class="hidden md:flex items-center gap-1">
          <button
            v-for="cat in ['Todos', 'Tech', 'Apparel', 'Lifestyle']"
            :key="cat"
            @click="navigateHome(cat)"
            class="px-3 py-1.5 text-sm font-medium rounded-lg transition cursor-pointer"
            :class="productStore.selectedCategory === cat && route.path === '/'
              ? 'bg-zinc-800 text-white' 
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'"
          >
            {{ cat }}
          </button>
        </nav>
      </div>

      <!-- Barra de Busca -->
      <div class="hidden sm:block flex-1 max-w-md mx-8">
        <div class="relative">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg class="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Buscar produtos..."
            :value="productStore.searchQuery"
            @input="handleSearch"
            class="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <!-- Ações (Carrinho, Perfil, Mobile Menu) -->
      <div class="flex items-center gap-4">
        <!-- Favoritos -->
        <button
          @click="navigateHome('Favoritos')"
          class="relative p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 transition cursor-pointer"
          aria-label="Favoritos"
        >
          <svg class="h-5 w-5" :class="productStore.selectedCategory === 'Favoritos' && route.path === '/' ? 'fill-current text-rose-500' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span
            v-if="wishlistStore.wishlistCount > 0"
            class="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-zinc-950"
          >
            {{ wishlistStore.wishlistCount }}
          </span>
        </button>

        <!-- Carrinho -->
        <button
          @click="cartStore.toggleCart"
          class="relative p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 transition cursor-pointer"
          aria-label="Carrinho de compras"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span
            v-if="cartStore.cartCount > 0"
            class="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-zinc-950 animate-pulse"
          >
            {{ cartStore.cartCount }}
          </span>
        </button>

        <!-- Perfil -->
        <router-link
          to="/profile"
          class="flex items-center justify-center p-1 rounded-full border border-zinc-800 hover:border-zinc-700 transition"
          :class="route.path === '/profile' ? 'ring-2 ring-indigo-500' : ''"
        >
          <img
            v-if="authStore.user?.avatar"
            :src="authStore.user.avatar"
            alt="Avatar"
            class="h-7 w-7 rounded-full object-cover"
          />
          <div v-else class="h-7 w-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
            {{ authStore.user?.name.charAt(0) || 'U' }}
          </div>
        </router-link>

        <!-- Hamburguer Menu Mobile -->
        <button
          @click="isMobileMenuOpen = !isMobileMenuOpen"
          class="md:hidden p-2 text-zinc-400 hover:text-white rounded-xl transition cursor-pointer"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              v-if="!isMobileMenuOpen"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
            <path
              v-else
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

    </div>

    <!-- Mobile Menu -->
    <div
      v-if="isMobileMenuOpen"
      class="md:hidden border-t border-zinc-800 bg-zinc-950/95 p-4 flex flex-col gap-4 animate-fade-in"
    >
      <!-- Busca no Mobile -->
      <div class="relative">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg class="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Buscar produtos..."
          :value="productStore.searchQuery"
          @input="handleSearch"
          class="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      <!-- Categorias no Mobile -->
      <div class="flex flex-col gap-1">
        <button
          v-for="cat in ['Todos', 'Tech', 'Apparel', 'Lifestyle']"
          :key="cat"
          @click="navigateHome(cat)"
          class="w-full text-left px-3 py-2 text-sm font-medium rounded-lg transition cursor-pointer"
          :class="productStore.selectedCategory === cat && route.path === '/'
            ? 'bg-zinc-800 text-white' 
            : 'text-zinc-400 hover:text-white'"
        >
          {{ cat }}
        </button>
      </div>
    </div>
  </header>
</template>
