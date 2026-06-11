<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const emailInput = ref('')
const nameInput = ref('')
const passwordInput = ref('')
const isLoginMode = ref(true) // true = login, false = registrar
const isLoggingIn = ref(false)
const errorMessage = ref('')

async function handleSubmit(e: Event) {
  e.preventDefault()
  errorMessage.value = ''
  
  if (isLoginMode.value) {
    if (!emailInput.value || !passwordInput.value) return
    isLoggingIn.value = true
    try {
      await authStore.login(emailInput.value, passwordInput.value)
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : 'Erro ao realizar login. Verifique suas credenciais.'
    } finally {
      isLoggingIn.value = false
    }
  } else {
    if (!nameInput.value || !emailInput.value || !passwordInput.value) return
    isLoggingIn.value = true
    try {
      await authStore.register(nameInput.value, emailInput.value, passwordInput.value)
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : 'Erro ao criar conta.'
    } finally {
      isLoggingIn.value = false
    }
  }
}

function handleLogout() {
  authStore.logout()
  router.push('/')
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function getStatusClass(status: string) {
  switch (status) {
    case 'pending': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
    case 'processing': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
    case 'shipped': return 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
    case 'delivered': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
    default: return 'bg-zinc-800 text-zinc-400 border border-zinc-700'
  }
}

function translateStatus(status: string) {
  switch (status) {
    case 'pending': return 'Pendente'
    case 'processing': return 'Processando'
    case 'shipped': return 'Enviado'
    case 'delivered': return 'Entregue'
    default: return status
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl pb-16">
    
    <!-- ESTADO: NÃO AUTENTICADO (LOGIN / CADASTRO) -->
    <div v-if="!authStore.isAuthenticated" class="max-w-md mx-auto border border-zinc-900 bg-zinc-950/40 p-8 rounded-2xl shadow-2xl space-y-6">
      <div class="text-center space-y-2">
        <h2 class="text-2xl font-extrabold tracking-tight text-white">
          {{ isLoginMode ? 'Acesse sua Conta' : 'Crie sua Conta' }}
        </h2>
        <p class="text-xs text-zinc-500">
          {{ isLoginMode ? 'Faça login para acompanhar seus pedidos e gerenciar preferências.' : 'Preencha os dados abaixo para se cadastrar.' }}
        </p>
      </div>

      <div v-if="errorMessage" class="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs rounded-xl p-3 text-center">
        {{ errorMessage }}
      </div>

      <form @submit="handleSubmit" class="space-y-4">
        <div v-if="!isLoginMode">
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Nome Completo</label>
          <input
            type="text"
            required
            v-model="nameInput"
            placeholder="Seu nome"
            class="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">E-mail</label>
          <input
            type="email"
            required
            v-model="emailInput"
            placeholder="voce@exemplo.com"
            class="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Senha</label>
          <input
            type="password"
            required
            v-model="passwordInput"
            placeholder="Sua senha"
            class="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>

        <button
          type="submit"
          :disabled="isLoggingIn"
          class="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/10 hover:opacity-95 transition cursor-pointer"
        >
          <span v-if="isLoggingIn">{{ isLoginMode ? 'Autenticando...' : 'Cadastrando...' }}</span>
          <span v-else>{{ isLoginMode ? 'Acessar' : 'Cadastrar' }}</span>
        </button>
      </form>

      <div class="text-center pt-2">
        <button 
          @click="isLoginMode = !isLoginMode; errorMessage = ''; passwordInput = ''" 
          class="text-xs text-indigo-400 hover:text-indigo-300 transition underline cursor-pointer bg-transparent border-none"
        >
          {{ isLoginMode ? 'Não tem uma conta? Cadastre-se' : 'Já possui uma conta? Faça Login' }}
        </button>
      </div>
    </div>

    <!-- ESTADO: AUTENTICADO -->
    <div v-else class="space-y-10 animate-fade-in">
      <!-- Header do Perfil -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6 border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl shadow-xl">
        <div class="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            v-if="authStore.user?.avatar"
            :src="authStore.user.avatar"
            alt="Avatar"
            class="h-16 w-16 rounded-full object-cover border-2 border-indigo-500"
          />
          <div v-else class="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-xl font-bold text-white">
            {{ authStore.user?.name.charAt(0) || 'U' }}
          </div>
          <div>
            <h3 class="text-xl font-bold text-white">{{ authStore.user?.name }}</h3>
            <p class="text-xs text-zinc-500 mt-1">{{ authStore.user?.email }}</p>
          </div>
        </div>

        <button
          @click="handleLogout"
          class="rounded-xl border border-zinc-800 bg-zinc-900/30 px-4 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition cursor-pointer"
        >
          Desconectar
        </button>
      </div>

      <!-- Histórico de Pedidos -->
      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-bold text-white tracking-tight">Seus Pedidos</h3>
          <p class="text-xs text-zinc-500 mt-1">Lista completa de transações realizadas nesta sessão.</p>
        </div>

        <!-- Pedidos Vazios -->
        <div v-if="authStore.orders.length === 0" class="text-center py-16 border border-zinc-900 rounded-2xl bg-zinc-950/10 backdrop-blur-sm">
          <svg class="mx-auto h-12 w-12 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h4 class="mt-4 text-sm font-semibold text-white">Nenhum pedido efetuado</h4>
          <p class="mt-2 text-xs text-zinc-500">Faça compras e adicione produtos ao carrinho para visualizá-los aqui.</p>
          <router-link
            to="/"
            class="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
          >
            Ir para a Home
          </router-link>
        </div>

        <!-- Listagem de Pedidos -->
        <div v-else class="space-y-6">
          <div
            v-for="order in authStore.orders"
            :key="order.id"
            class="border border-zinc-900 bg-zinc-950/40 rounded-2xl overflow-hidden shadow-lg"
          >
            <!-- Topo do Pedido -->
            <div class="bg-zinc-900/20 border-b border-zinc-900 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div class="flex gap-6 flex-wrap">
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Identificador</span>
                  <p class="font-bold text-white mt-1">{{ order.id }}</p>
                </div>
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Realizado em</span>
                  <p class="font-bold text-zinc-300 mt-1">{{ order.date }}</p>
                </div>
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Valor Total</span>
                  <p class="font-black text-indigo-400 mt-1">{{ formatCurrency(order.total) }}</p>
                </div>
              </div>
              <div>
                <span
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  :class="getStatusClass(order.status)"
                >
                  {{ translateStatus(order.status) }}
                </span>
              </div>
            </div>

            <!-- Corpo / Itens do Pedido -->
            <div class="p-4 sm:p-6 space-y-4">
              <div
                v-for="item in order.items"
                :key="`${item.product.id}-${item.selectedSize}-${item.selectedColor}`"
                class="flex items-center gap-4 text-xs"
              >
                <img
                  :src="item.product.image"
                  :alt="item.product.name"
                  class="h-10 w-10 rounded-lg object-cover bg-zinc-900"
                />
                <div class="flex-1 min-w-0">
                  <h4 class="font-semibold text-white truncate hover:text-indigo-400">
                    <router-link :to="`/product/${item.product.id}`">{{ item.product.name }}</router-link>
                  </h4>
                  <p class="text-[10px] text-zinc-500 mt-0.5">
                    Quantidade: {{ item.quantity }}
                    <span v-if="item.selectedColor"> • Cor: {{ item.selectedColor }}</span>
                    <span v-if="item.selectedSize"> • Tam: {{ item.selectedSize }}</span>
                  </p>
                </div>
                <div class="text-right font-bold text-white">
                  {{ formatCurrency(item.product.price * item.quantity) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>
