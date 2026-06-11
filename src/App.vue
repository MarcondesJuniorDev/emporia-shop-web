<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import CartDrawer from './components/CartDrawer.vue'
import ToastContainer from './components/ToastContainer.vue'
import { useAuthStore } from './stores/auth'

const authStore = useAuthStore()

onMounted(() => {
  authStore.initAuth()
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 antialiased selection:bg-indigo-500 selection:text-white">
    <!-- Notificações Toast Globais -->
    <ToastContainer />

    <!-- Header Global -->
    <AppHeader />

    <!-- Área de Conteúdo Principal com Transição Fluida -->
    <main class="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <RouterView v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>

    <!-- Rodapé Minimalista -->
    <footer class="border-t border-zinc-900 bg-zinc-950/60 py-6 text-center text-xs text-zinc-500 space-y-2">
      <p>&copy; 2026 Emporia Shop. Todos os direitos reservados. Projeto Frontend de Demonstração.</p>
      <p>
        <router-link to="/admin" class="text-indigo-400 hover:text-indigo-300 font-semibold transition underline">Acessar Painel de Administração (/admin)</router-link>
      </p>
    </footer>

    <!-- Carrinho Lateral -->
    <CartDrawer />
  </div>
</template>

