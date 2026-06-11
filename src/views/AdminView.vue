<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useProductStore } from '../stores/products'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import type { Product } from '../types'

const productStore = useProductStore()
const authStore = useAuthStore()
const toastStore = useToastStore()

const activeTab = ref<'orders' | 'inventory'>('orders')
const showAddModal = ref(false)

// Estado para novo produto
const newProductForm = ref({
  name: '',
  description: '',
  price: 0,
  category: 'Tech',
  image: '',
  stock: 10
})

onMounted(() => {
  productStore.fetchCategories()
  productStore.fetchProducts()
})

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

// Estatísticas
const totalRevenue = computed(() => {
  return authStore.orders.reduce((sum, order) => sum + order.total, 0)
})

const totalOrders = computed(() => {
  return authStore.orders.length
})

const avgTicket = computed(() => {
  if (totalOrders.value === 0) return 0
  return totalRevenue.value / totalOrders.value
})

const totalProductsCount = computed(() => {
  return productStore.products.length
})

// Gerenciamento de Pedidos
function updateOrderStatus(orderId: string, newStatus: 'pending' | 'processing' | 'shipped' | 'delivered') {
  const order = authStore.orders.find(o => o.id === orderId)
  if (order) {
    order.status = newStatus
    toastStore.addToast(`Pedido ${orderId} atualizado para "${translateStatus(newStatus)}"!`, 'success')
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

function getStatusClass(status: string) {
  switch (status) {
    case 'pending': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
    case 'processing': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
    case 'shipped': return 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
    case 'delivered': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
    default: return 'bg-zinc-800 text-zinc-400'
  }
}

// Controle de Estoque
function adjustStock(productId: string, amount: number) {
  const product = productStore.products.find(p => p.id === productId)
  if (product) {
    const newStock = Math.max(0, product.stock + amount)
    productStore.updateLocalProductStock(productId, newStock)
    toastStore.addToast(`Estoque de "${product.name}" ajustado para ${newStock}.`, 'info')
  }
}

// Criação de Produto
function handleAddProduct(e: Event) {
  e.preventDefault()
  
  const form = newProductForm.value
  if (!form.name || !form.image || form.price <= 0) {
    toastStore.addToast('Por favor, preencha os campos obrigatórios corretamente.', 'error')
    return
  }

  const newProduct: Product = {
    id: `prod-${Math.floor(1000 + Math.random() * 9000)}`,
    name: form.name,
    description: form.description || 'Nenhuma descrição fornecida.',
    price: form.price,
    category: form.category,
    image: form.image,
    rating: { rate: 5.0, count: 1 },
    stock: form.stock,
    featured: false
  }

  // Adiciona na store local
  productStore.addLocalProduct(newProduct)
  toastStore.addToast(`Produto "${newProduct.name}" cadastrado e adicionado ao catálogo!`, 'success')

  // Reseta form e fecha modal
  newProductForm.value = {
    name: '',
    description: '',
    price: 0,
    category: 'Tech',
    image: '',
    stock: 10
  }
  showAddModal.value = false
}
</script>

<template>
  <div class="mx-auto max-w-7xl pb-16 space-y-10">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-3xl font-extrabold tracking-tight text-white">Painel de Administração</h2>
        <p class="text-xs text-zinc-500 mt-1">Gerencie produtos, estoque, vendas e pedidos recebidos em tempo real.</p>
      </div>
      
      <button
        @click="showAddModal = true"
        class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95 cursor-pointer transition"
      >
        <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
        </svg>
        Adicionar Produto
      </button>
    </div>

    <!-- CARDS DE ESTATÍSTICA (KPIs) -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <!-- Faturamento -->
      <div class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Faturamento Geral</span>
          <h4 class="text-2xl font-black text-white mt-1.5">{{ formatCurrency(totalRevenue) }}</h4>
        </div>
        <div class="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <!-- Pedidos -->
      <div class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Pedidos Aprovados</span>
          <h4 class="text-2xl font-black text-white mt-1.5">{{ totalOrders }}</h4>
        </div>
        <div class="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
      </div>

      <!-- Ticket Médio -->
      <div class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Ticket Médio</span>
          <h4 class="text-2xl font-black text-white mt-1.5">{{ formatCurrency(avgTicket) }}</h4>
        </div>
        <div class="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
          </svg>
        </div>
      </div>

      <!-- Total de Itens -->
      <div class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Total de Produtos</span>
          <h4 class="text-2xl font-black text-white mt-1.5">{{ totalProductsCount }}</h4>
        </div>
        <div class="p-3 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
      </div>
    </div>

    <!-- ABAS PRINCIPAIS -->
    <div class="space-y-6">
      <div class="flex border-b border-zinc-900 gap-4">
        <button
          @click="activeTab = 'orders'"
          class="pb-3 text-sm font-bold tracking-wide relative cursor-pointer"
          :class="activeTab === 'orders' ? 'text-white' : 'text-zinc-500 hover:text-white'"
        >
          Pedidos Recebidos ({{ totalOrders }})
          <span v-if="activeTab === 'orders'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"></span>
        </button>
        <button
          @click="activeTab = 'inventory'"
          class="pb-3 text-sm font-bold tracking-wide relative cursor-pointer"
          :class="activeTab === 'inventory' ? 'text-white' : 'text-zinc-500 hover:text-white'"
        >
          Controle de Estoque & Produtos ({{ totalProductsCount }})
          <span v-if="activeTab === 'inventory'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"></span>
        </button>
      </div>

      <!-- TAB 1: PEDIDOS -->
      <div v-if="activeTab === 'orders'" class="space-y-6">
        <div v-if="authStore.orders.length === 0" class="text-center py-20 border border-dashed border-zinc-900 rounded-2xl bg-zinc-950/10">
          <svg class="mx-auto h-12 w-12 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h4 class="mt-4 text-sm font-semibold text-white">Nenhum pedido recebido</h4>
          <p class="mt-2 text-xs text-zinc-500">Os pedidos efetuados por clientes aparecerão listados aqui.</p>
        </div>

        <div v-else class="space-y-6">
          <div
            v-for="order in authStore.orders"
            :key="order.id"
            class="border border-zinc-900 bg-zinc-950/40 rounded-2xl overflow-hidden shadow-lg animate-fade-in"
          >
            <!-- Topo do Pedido -->
            <div class="bg-zinc-900/25 border-b border-zinc-900 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div class="flex gap-6 flex-wrap">
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Identificador</span>
                  <p class="font-bold text-white mt-1">{{ order.id }}</p>
                </div>
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Data</span>
                  <p class="font-bold text-zinc-300 mt-1">{{ order.date }}</p>
                </div>
                <div>
                  <span class="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Total do Pedido</span>
                  <p class="font-black text-indigo-400 mt-1">{{ formatCurrency(order.total) }}</p>
                </div>
              </div>

              <!-- Controles de Status do Admin -->
              <div class="flex items-center gap-3">
                <span
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  :class="getStatusClass(order.status)"
                >
                  {{ translateStatus(order.status) }}
                </span>
                
                <select
                  :value="order.status"
                  @change="e => updateOrderStatus(order.id, (e.target as HTMLSelectElement).value as any)"
                  class="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-[10px] text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="processing">Processando</option>
                  <option value="shipped">Enviado</option>
                  <option value="delivered">Entregue</option>
                </select>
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
                  <h4 class="font-semibold text-white truncate">{{ item.product.name }}</h4>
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

      <!-- TAB 2: INVENTÁRIO -->
      <div v-if="activeTab === 'inventory'" class="space-y-4">
        <div class="overflow-x-auto border border-zinc-900 bg-zinc-950/40 rounded-2xl shadow-xl">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-zinc-900 text-[10px] font-bold text-zinc-500 uppercase tracking-wider bg-zinc-900/10">
                <th class="py-4 px-6">Produto</th>
                <th class="py-4 px-6">Categoria</th>
                <th class="py-4 px-6">Preço</th>
                <th class="py-4 px-6 text-center">Estoque Atual</th>
                <th class="py-4 px-6 text-right">Ajuste Rápido</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-zinc-900 text-zinc-300">
              <tr v-for="product in productStore.products" :key="product.id" class="hover:bg-zinc-900/10 transition">
                <td class="py-4 px-6 flex items-center gap-3">
                  <img :src="product.image" :alt="product.name" class="h-10 w-10 rounded-lg object-cover bg-zinc-900" />
                  <div>
                    <span class="font-bold text-white block">{{ product.name }}</span>
                    <span class="text-[10px] text-zinc-600 block">ID: {{ product.id }}</span>
                  </div>
                </td>
                <td class="py-4 px-6">{{ product.category }}</td>
                <td class="py-4 px-6 font-bold text-white">{{ formatCurrency(product.price) }}</td>
                <td class="py-4 px-6 text-center font-bold">
                  <span
                    class="rounded px-2 py-0.5"
                    :class="product.stock <= 5 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'"
                  >
                    {{ product.stock }} un.
                  </span>
                </td>
                <td class="py-4 px-6 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <button
                      @click="adjustStock(product.id, -1)"
                      class="h-8 w-8 flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/30 text-zinc-400 hover:text-white cursor-pointer transition"
                    >
                      -1
                    </button>
                    <button
                      @click="adjustStock(product.id, 5)"
                      class="h-8 px-2 flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/30 text-zinc-400 hover:text-white cursor-pointer transition"
                    >
                      +5
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL DE CADASTRO DE PRODUTO -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div class="w-full max-w-lg border border-zinc-900 bg-zinc-950 p-6 rounded-2xl shadow-2xl space-y-6 relative animate-fade-in">
        <div class="flex items-center justify-between border-b border-zinc-900 pb-4">
          <h3 class="text-lg font-bold text-white">Cadastrar Novo Produto</h3>
          <button
            @click="showAddModal = false"
            class="text-zinc-500 hover:text-white transition cursor-pointer"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit="handleAddProduct" class="space-y-4 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Nome do Produto *</label>
              <input
                type="text"
                required
                v-model="newProductForm.name"
                placeholder="Ex: Teclado Mecânico S1"
                class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Categoria</label>
              <select
                v-model="newProductForm.category"
                class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Tech">Tech</option>
                <option value="Apparel">Apparel</option>
                <option value="Lifestyle">Lifestyle</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Preço (R$) *</label>
              <input
                type="number"
                step="0.01"
                required
                v-model.number="newProductForm.price"
                placeholder="0.00"
                class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Estoque Inicial</label>
              <input
                type="number"
                v-model.number="newProductForm.stock"
                placeholder="10"
                class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">URL da Imagem *</label>
            <input
              type="text"
              required
              v-model="newProductForm.image"
              placeholder="https://images.unsplash.com/..."
              class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Descrição</label>
            <textarea
              rows="3"
              v-model="newProductForm.description"
              placeholder="Descreva detalhes ou especificações do produto"
              class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            class="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/10 hover:opacity-95 transition cursor-pointer"
          >
            Adicionar Produto
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
