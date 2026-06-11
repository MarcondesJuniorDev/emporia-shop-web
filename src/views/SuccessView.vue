<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const orderId = computed(() => route.query.orderId as string)

// Busca o pedido correspondente no histórico do usuário
const order = computed(() => {
  return authStore.orders.find(o => o.id === orderId.value)
})

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

// Data estimada (5 dias úteis a partir de hoje)
const estimatedDeliveryDate = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + 5)
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})
</script>

<template>
  <div class="mx-auto max-w-2xl text-center py-12 pb-20 space-y-8">
    <!-- Ícone de Sucesso -->
    <div class="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
      <div class="absolute inset-0 rounded-full bg-emerald-500/5 animate-ping opacity-75"></div>
      <svg class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
      </svg>
    </div>

    <!-- Título de Sucesso -->
    <div class="space-y-3">
      <h2 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Compra Confirmada!</h2>
      <p class="text-sm text-zinc-400 max-w-md mx-auto">
        Obrigado por comprar na Emporia. Seu pagamento foi processado com sucesso e o envio está sendo preparado.
      </p>
    </div>

    <!-- Detalhes do Pedido Card -->
    <div v-if="order" class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl text-left space-y-4 shadow-xl">
      <div class="flex items-center justify-between border-b border-zinc-900 pb-4 text-sm">
        <div>
          <span class="text-zinc-500">ID do Pedido</span>
          <p class="font-bold text-white mt-0.5">{{ order.id }}</p>
        </div>
        <div class="text-right">
          <span class="text-zinc-500">Data</span>
          <p class="font-bold text-white mt-0.5">{{ order.date }}</p>
        </div>
      </div>

      <!-- Rastreador de Status -->
      <div class="py-4">
        <h4 class="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-6">Status da Entrega</h4>
        <div class="flex items-center justify-between relative">
          <!-- Linha de Fundo -->
          <div class="absolute top-3.5 left-0 right-0 h-0.5 bg-zinc-800 -z-10"></div>
          <!-- Linha Ativa -->
          <div class="absolute top-3.5 left-0 w-1/3 h-0.5 bg-indigo-500 -z-10"></div>
          
          <div class="flex flex-col items-center gap-2">
            <span class="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center border-4 border-zinc-950 text-xs font-bold">1</span>
            <span class="text-[10px] font-bold text-white uppercase tracking-wide">Confirmado</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <span class="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center border-4 border-zinc-950 text-xs font-bold">2</span>
            <span class="text-[10px] font-bold text-white uppercase tracking-wide">Faturamento</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <span class="h-8 w-8 rounded-full bg-zinc-900 text-zinc-500 flex items-center justify-center border-4 border-zinc-950 text-xs font-bold border-zinc-800">3</span>
            <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Despachado</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <span class="h-8 w-8 rounded-full bg-zinc-900 text-zinc-500 flex items-center justify-center border-4 border-zinc-950 text-xs font-bold border-zinc-800">4</span>
            <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Entregue</span>
          </div>
        </div>
      </div>

      <!-- Estimativa de Entrega -->
      <div class="bg-zinc-900/30 border border-zinc-900/60 p-4 rounded-xl flex items-start gap-3 text-sm">
        <svg class="h-5 w-5 text-indigo-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <div>
          <h5 class="font-bold text-white">Entrega Estimada</h5>
          <p class="text-xs text-zinc-400 mt-1">Previsão de entrega em sua residência até o dia <span class="text-indigo-400 font-semibold">{{ estimatedDeliveryDate }}</span>.</p>
        </div>
      </div>

      <!-- Resumo Valores -->
      <div class="border-t border-zinc-900 pt-4 flex justify-between text-sm font-bold text-white">
        <span>Total Pago</span>
        <span class="text-indigo-400 text-base">{{ formatCurrency(order.total) }}</span>
      </div>
    </div>

    <!-- Botões Finais -->
    <div class="pt-4 flex flex-col sm:flex-row justify-center gap-4">
      <button
        @click="router.push('/profile')"
        class="rounded-xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-sm px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800/80 transition cursor-pointer"
      >
        Acompanhar Pedidos
      </button>
      <button
        @click="router.push('/')"
        class="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-500 transition cursor-pointer"
      >
        Continuar Comprando
      </button>
    </div>
  </div>
</template>
