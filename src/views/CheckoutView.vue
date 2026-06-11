<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { api } from '../services/api'

const cartStore = useCartStore()
const authStore = useAuthStore()
const toastStore = useToastStore()
const router = useRouter()

const currentStep = ref<number>(1) // 1: Entrega, 2: Pagamento, 3: Resumo
const isSubmitting = ref<boolean>(false)
const paymentMethod = ref<'card' | 'pix'>('card')

// Formulário de Entrega
const shippingForm = ref({
  name: authStore.user?.name || '',
  email: authStore.user?.email || '',
  street: '',
  city: '',
  zipCode: '',
  country: 'Brasil'
})

// Formulário de Cartão
const cardForm = ref({
  number: '',
  name: '',
  expiry: '',
  cvv: ''
})

const formErrors = ref<Record<string, string>>({})
const promoCode = ref('')
function applyPromo() {
  if (promoCode.value.trim()) {
    cartStore.applyCoupon(promoCode.value)
    promoCode.value = ''
  }
}

// Simulação de Timer Pix
const pixCountdown = ref(300)
let pixIntervalId: ReturnType<typeof setInterval> | undefined = undefined
let pixAutoApprovalTimeoutId: ReturnType<typeof setTimeout> | undefined = undefined

const formattedPixCountdown = computed(() => {
  const minutes = Math.floor(pixCountdown.value / 60)
  const seconds = pixCountdown.value % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

function startPixTimer() {
  stopPixTimer()
  pixCountdown.value = 300
  pixIntervalId = setInterval(() => {
    if (pixCountdown.value > 0) {
      pixCountdown.value--
    } else {
      stopPixTimer()
    }
  }, 1000)
}

function stopPixTimer() {
  if (pixIntervalId) {
    clearInterval(pixIntervalId)
    pixIntervalId = undefined
  }
}

function copyPixKey() {
  const key = '00020126580014br.gov.bcb.pix0136EMP-d73df9bd-c875-4309-8422-902544ce0e2a52040000530398654061899.005802BR5912EMPORIA SHOP6009Sao Paulo62070503***63046D3E'
  navigator.clipboard.writeText(key)
  toastStore.addToast('Código Pix copiado para área de transferência!', 'success')
}

function watchPixApproval() {
  clearTimeout(pixAutoApprovalTimeoutId)
  pixAutoApprovalTimeoutId = setTimeout(() => {
    if (currentStep.value === 2 && paymentMethod.value === 'pix' && !isSubmitting.value) {
      toastStore.addToast('Pagamento PIX detectado! Finalizando pedido...', 'success')
      handlePlaceOrder()
    }
  }, 10000)
}

watch([currentStep, paymentMethod], ([step, method]) => {
  if (step === 2 && method === 'pix') {
    startPixTimer()
    watchPixApproval()
  } else {
    stopPixTimer()
    clearTimeout(pixAutoApprovalTimeoutId)
  }
})

onUnmounted(() => {
  stopPixTimer()
  clearTimeout(pixAutoApprovalTimeoutId)
})

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

// Validações
function validateStep1() {
  const errors: Record<string, string> = {}
  if (!shippingForm.value.name) errors.name = 'Nome é obrigatório'
  if (!shippingForm.value.email) errors.email = 'E-mail é obrigatório'
  else if (!/\S+@\S+\.\S+/.test(shippingForm.value.email)) errors.email = 'E-mail inválido'
  if (!shippingForm.value.street) errors.street = 'Endereço é obrigatório'
  if (!shippingForm.value.city) errors.city = 'Cidade é obrigatória'
  if (!shippingForm.value.zipCode) errors.zipCode = 'CEP é obrigatório'
  
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

function validateStep2() {
  if (paymentMethod.value === 'pix') return true
  
  const errors: Record<string, string> = {}
  if (!cardForm.value.number || cardForm.value.number.length < 16) errors.cardNumber = 'Número de cartão inválido'
  if (!cardForm.value.name) errors.cardName = 'Nome do titular é obrigatório'
  if (!cardForm.value.expiry || !/^\d{2}\/\d{2}$/.test(cardForm.value.expiry)) errors.cardExpiry = 'Data inválida (MM/AA)'
  if (!cardForm.value.cvv || cardForm.value.cvv.length < 3) errors.cardCvv = 'CVV inválido'
  
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

function nextStep() {
  if (currentStep.value === 1) {
    if (validateStep1()) currentStep.value = 2
  } else if (currentStep.value === 2) {
    if (validateStep2()) currentStep.value = 3
  }
}

function prevStep() {
  if (currentStep.value > 1) {
    formErrors.value = {}
    currentStep.value--
  }
}

async function handlePlaceOrder() {
  if (cartStore.items.length === 0) return
  
  isSubmitting.value = true
  try {
    const orderData = {
      items: [...cartStore.items],
      total: cartStore.cartTotal,
      shippingAddress: {
        street: shippingForm.value.street,
        city: shippingForm.value.city,
        zipCode: shippingForm.value.zipCode,
        country: shippingForm.value.country
      }
    }
    
    // Simulação da API de Checkout
    const order = await api.simulateCheckout(orderData)
    
    // Salva na store global do usuário
    authStore.addOrder(order)
    
    // Limpa carrinho
    cartStore.clearCart()
    
    // Redireciona para sucesso
    router.push({
      path: '/success',
      query: { orderId: order.id }
    })
  } catch (error) {
    console.error('Erro ao realizar pedido:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-7xl pb-16">
    <h2 class="text-3xl font-extrabold tracking-tight text-white mb-8">Checkout Seguro</h2>

    <!-- CARRINHO VAZIO NO CHECKOUT -->
    <div v-if="cartStore.items.length === 0 && !isSubmitting" class="text-center py-20 border border-zinc-800 rounded-2xl bg-zinc-950/20">
      <svg class="mx-auto h-12 w-12 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
      <h3 class="mt-4 text-lg font-medium text-white">Seu carrinho está vazio</h3>
      <p class="mt-2 text-sm text-zinc-500">Adicione produtos para finalizar sua compra.</p>
      <router-link
        to="/"
        class="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
      >
        Ver Catálogo
      </router-link>
    </div>

    <!-- PROCESSO DE CHECKOUT -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Carregando Estado Final -->
      <div v-if="isSubmitting" class="lg:col-span-12 text-center py-24 border border-zinc-900 rounded-2xl bg-zinc-950/40 backdrop-blur-md space-y-6">
        <div class="relative mx-auto h-16 w-16">
          <div class="absolute inset-0 rounded-full border-4 border-zinc-800"></div>
          <div class="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
        </div>
        <div class="space-y-2">
          <h3 class="text-xl font-bold text-white">Processando seu pagamento...</h3>
          <p class="text-sm text-zinc-500 max-w-sm mx-auto">Por favor, não feche esta janela. Estamos confirmando a transação com a instituição financeira.</p>
        </div>
      </div>

      <!-- Lado Esquerdo: Formulários (Passos) -->
      <div v-else class="lg:col-span-8 space-y-6">
        <!-- Barra de Progresso do Checkout -->
        <div class="flex items-center justify-between border border-zinc-900 bg-zinc-950/50 p-4 rounded-xl">
          <div v-for="step in [1, 2, 3]" :key="step" class="flex items-center">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition"
              :class="currentStep === step 
                ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20' 
                : currentStep > step ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'"
            >
              <svg v-if="currentStep > step" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span v-else>{{ step }}</span>
            </span>
            <span 
              class="ml-2 text-xs font-semibold"
              :class="currentStep === step ? 'text-white' : 'text-zinc-500'"
            >
              {{ step === 1 ? 'Entrega' : step === 2 ? 'Pagamento' : 'Revisão' }}
            </span>
            <div v-if="step < 3" class="h-px w-12 sm:w-20 bg-zinc-800 mx-4"></div>
          </div>
        </div>

        <!-- Conteúdo dos Passos -->
        <div class="border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl space-y-6 shadow-xl">
          <!-- PASSO 1: ENDEREÇO DE ENTREGA -->
          <div v-if="currentStep === 1" class="space-y-4">
            <h3 class="text-lg font-bold text-white">Endereço de Entrega</h3>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Nome Completo</label>
                <input
                  type="text"
                  v-model="shippingForm.name"
                  placeholder="Seu nome completo"
                  class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  :class="formErrors.name ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                />
                <span v-if="formErrors.name" class="text-xs text-rose-400 mt-1 block">{{ formErrors.name }}</span>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">E-mail</label>
                <input
                  type="email"
                  v-model="shippingForm.email"
                  placeholder="voce@exemplo.com"
                  class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  :class="formErrors.email ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                />
                <span v-if="formErrors.email" class="text-xs text-rose-400 mt-1 block">{{ formErrors.email }}</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Endereço de Entrega</label>
              <input
                type="text"
                v-model="shippingForm.street"
                placeholder="Rua, número, apto, etc."
                class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                :class="formErrors.street ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
              />
              <span v-if="formErrors.street" class="text-xs text-rose-400 mt-1 block">{{ formErrors.street }}</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Cidade</label>
                <input
                  type="text"
                  v-model="shippingForm.city"
                  placeholder="Cidade"
                  class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  :class="formErrors.city ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                />
                <span v-if="formErrors.city" class="text-xs text-rose-400 mt-1 block">{{ formErrors.city }}</span>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">CEP</label>
                <input
                  type="text"
                  v-model="shippingForm.zipCode"
                  placeholder="00000-000"
                  class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  :class="formErrors.zipCode ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                />
                <span v-if="formErrors.zipCode" class="text-xs text-rose-400 mt-1 block">{{ formErrors.zipCode }}</span>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">País</label>
                <input
                  type="text"
                  v-model="shippingForm.country"
                  disabled
                  class="w-full bg-zinc-900/40 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-500 focus:outline-none cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <!-- PASSO 2: MÉTODO DE PAGAMENTO -->
          <div v-if="currentStep === 2" class="space-y-6">
            <h3 class="text-lg font-bold text-white">Método de Pagamento</h3>

            <!-- Abas do Método -->
            <div class="flex gap-4 border-b border-zinc-900 pb-4">
              <button
                type="button"
                @click="paymentMethod = 'card'"
                class="flex-1 py-3 px-4 border rounded-xl text-sm font-semibold tracking-wide transition cursor-pointer flex items-center justify-center gap-2"
                :class="paymentMethod === 'card' 
                  ? 'bg-zinc-900 border-indigo-500 text-indigo-400 shadow-md' 
                  : 'bg-zinc-950/20 border-zinc-800 text-zinc-400 hover:border-zinc-700'"
              >
                <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Cartão de Crédito
              </button>
              <button
                type="button"
                @click="paymentMethod = 'pix'"
                class="flex-1 py-3 px-4 border rounded-xl text-sm font-semibold tracking-wide transition cursor-pointer flex items-center justify-center gap-2"
                :class="paymentMethod === 'pix' 
                  ? 'bg-zinc-900 border-indigo-500 text-indigo-400 shadow-md' 
                  : 'bg-zinc-950/20 border-zinc-800 text-zinc-400 hover:border-zinc-700'"
              >
                <svg class="h-4.5 w-4.5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m0 11v3m8-9h-1m-11 0H5m12 6h-1m-7 0H7M9 8h6m-6 3h6m-6 3h6m-7 4h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                PIX Instantâneo
              </button>
            </div>

            <!-- Formulário Cartão -->
            <div v-if="paymentMethod === 'card'" class="space-y-4">
              <!-- Cartão Interativo Renderizado em Tela -->
              <div class="relative w-full max-w-sm mx-auto aspect-[1.586] rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-6 text-white shadow-2xl flex flex-col justify-between overflow-hidden">
                <div class="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/5 blur-xl"></div>
                
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold tracking-widest text-white/70">EMPORIA CARD</span>
                  <svg class="h-8 w-12 text-white/90" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 .75c3.6 0 6.5 2.9 6.5 6.5s-2.9 6.5-6.5 6.5-6.5-2.9-6.5-6.5 2.9-6.5 6.5-6.5z" />
                  </svg>
                </div>

                <div class="space-y-1">
                  <p class="text-xl font-mono tracking-widest text-center py-2">
                    {{ cardForm.number || '•••• •••• •••• ••••' }}
                  </p>
                </div>

                <div class="flex items-center justify-between text-xs">
                  <div class="space-y-0.5">
                    <span class="text-[9px] uppercase tracking-wider text-white/50">Titular</span>
                    <p class="font-bold tracking-wide uppercase truncate max-w-[180px]">{{ cardForm.name || 'Nome do Titular' }}</p>
                  </div>
                  <div class="space-y-0.5">
                    <span class="text-[9px] uppercase tracking-wider text-white/50">Validade</span>
                    <p class="font-bold font-mono">{{ cardForm.expiry || 'MM/AA' }}</p>
                  </div>
                </div>
              </div>

              <!-- Inputs do Cartão -->
              <div class="space-y-4 pt-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Número do Cartão</label>
                  <input
                    type="text"
                    v-model="cardForm.number"
                    maxlength="16"
                    placeholder="4000 1234 5678 9010"
                    class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    :class="formErrors.cardNumber ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                  />
                  <span v-if="formErrors.cardNumber" class="text-xs text-rose-400 mt-1 block">{{ formErrors.cardNumber }}</span>
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Nome no Cartão</label>
                  <input
                    type="text"
                    v-model="cardForm.name"
                    placeholder="Nome igual ao impresso no cartão"
                    class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    :class="formErrors.cardName ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                  />
                  <span v-if="formErrors.cardName" class="text-xs text-rose-400 mt-1 block">{{ formErrors.cardName }}</span>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Validade</label>
                    <input
                      type="text"
                      v-model="cardForm.expiry"
                      maxlength="5"
                      placeholder="MM/AA"
                      class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      :class="formErrors.cardExpiry ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                    />
                    <span v-if="formErrors.cardExpiry" class="text-xs text-rose-400 mt-1 block">{{ formErrors.cardExpiry }}</span>
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Código CVV</label>
                    <input
                      type="password"
                      v-model="cardForm.cvv"
                      maxlength="4"
                      placeholder="123"
                      class="w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      :class="formErrors.cardCvv ? 'border-rose-500/50 focus:ring-rose-500/50' : 'border-zinc-800'"
                    />
                    <span v-if="formErrors.cardCvv" class="text-xs text-rose-400 mt-1 block">{{ formErrors.cardCvv }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Detalhes PIX -->
            <div v-else class="text-center py-6 space-y-6 animate-fade-in">
              <!-- Contador Regressivo Pix -->
              <div class="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                <span class="animate-pulse">●</span>
                Código expira em: <span class="font-mono font-bold ml-1">{{ formattedPixCountdown }}</span>
              </div>

              <div class="mx-auto flex h-36 w-36 items-center justify-center rounded-2xl bg-white p-3 shadow-xl relative group">
                <div class="absolute inset-0 border-2 border-indigo-500 rounded-2xl scale-[1.03] opacity-20 group-hover:opacity-40 transition"></div>
                <!-- Mock QR Code em SVG -->
                <svg class="h-full w-full text-zinc-950" viewBox="0 0 100 100" fill="currentColor">
                  <path d="M5 5h30v30H5zm5 5v20h20V10zm55-5h30v30h-30zm5 5v20h20V10zM5 65h30v30H5zm5 5v20h20V70zm45-5h10v10H55zm10 10h10v10H65zm10-10h10v10H75zm10 10h10v10H85zm-20 10h10v10H65zm10 0h10v10H75zm-30-20h10v10H45zm10 10h10v10H55zm10-10h10v10H65zm10 0h10v10H75zm10 10h10v10H85z" />
                </svg>
              </div>

              <!-- Copiar Código Pix -->
              <div class="space-y-3 max-w-sm mx-auto">
                <div class="flex gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-1">
                  <input
                    type="text"
                    readonly
                    value="00020126580014br.gov.bcb.pix0136EMP-d73df9bd-c875-4309-8422-902544ce0e2a52"
                    class="flex-1 bg-transparent px-3 text-[10px] text-zinc-400 overflow-ellipsis focus:outline-none"
                  />
                  <button
                    type="button"
                    @click="copyPixKey"
                    class="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer"
                  >
                    Copiar
                  </button>
                </div>

                <div class="space-y-2">
                  <p class="text-xs text-zinc-500">Escaneie o QR Code ou copie a chave Pix para pagar. O pagamento será aprovado automaticamente em 10 segundos!</p>
                  <button
                    type="button"
                    @click="handlePlaceOrder"
                    class="w-full text-xs font-bold text-indigo-400 hover:text-indigo-300 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition cursor-pointer"
                  >
                    Aprovar Pagamento Pix Manualmente (Acelerar)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- PASSO 3: REVISÃO DO PEDIDO -->
          <div v-if="currentStep === 3" class="space-y-6">
            <h3 class="text-lg font-bold text-white">Resumo do Pedido & Endereço</h3>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-900/30 border border-zinc-900 p-4 rounded-xl">
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-indigo-400">Dados de Entrega</h4>
                <p class="text-sm font-bold text-white mt-2">{{ shippingForm.name }}</p>
                <p class="text-xs text-zinc-400 mt-1">{{ shippingForm.email }}</p>
                <p class="text-xs text-zinc-400 mt-1">{{ shippingForm.street }}</p>
                <p class="text-xs text-zinc-400 mt-0.5">{{ shippingForm.city }} - CEP: {{ shippingForm.zipCode }}</p>
              </div>
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-indigo-400">Forma de Pagamento</h4>
                <div class="flex items-center gap-2 mt-2">
                  <span class="rounded bg-indigo-500/10 px-2 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                    {{ paymentMethod === 'card' ? 'Cartão de Crédito' : 'PIX Instantâneo' }}
                  </span>
                </div>
                <p v-if="paymentMethod === 'card'" class="text-xs text-zinc-400 mt-2">
                  Cartão final: •••• {{ cardForm.number.slice(-4) || 'XXXX' }}
                </p>
                <p v-else class="text-xs text-zinc-400 mt-2">
                  Aprovação imediata via QR Code.
                </p>
              </div>
            </div>
            
            <div class="space-y-2 text-xs text-zinc-500">
              <p>Ao clicar em "Confirmar e Realizar Pedido", você concorda com nossos Termos de Compra e Serviço.</p>
            </div>
          </div>

          <!-- Botões de Navegação dos Passos -->
          <div class="flex items-center justify-between border-t border-zinc-900 pt-6">
            <button
              v-if="currentStep > 1"
              type="button"
              @click="prevStep"
              class="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/20 px-4 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition cursor-pointer"
            >
              Voltar
            </button>
            <div v-else></div>

            <button
              v-if="currentStep < 3"
              type="button"
              @click="nextStep"
              class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition cursor-pointer"
            >
              Avançar
            </button>
            <button
              v-else
              type="button"
              @click="handlePlaceOrder"
              class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/10 hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
            >
              Confirmar e Realizar Pedido
            </button>
          </div>
        </div>
      </div>

      <!-- Lado Direito: Resumo de Valores e Itens do Carrinho -->
      <div class="lg:col-span-4 border border-zinc-900 bg-zinc-950/40 p-6 rounded-2xl space-y-6 shadow-xl sticky top-24">
        <h3 class="text-lg font-bold text-white border-b border-zinc-900 pb-3">Resumo da Compra</h3>

        <!-- Itens -->
        <div class="max-h-48 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
          <div
            v-for="item in cartStore.items"
            :key="`${item.product.id}-${item.selectedSize}-${item.selectedColor}`"
            class="flex items-center gap-3"
          >
            <img
              :src="item.product.image"
              :alt="item.product.name"
              class="h-12 w-12 rounded-lg object-cover bg-zinc-900"
            />
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-semibold text-white truncate">{{ item.product.name }}</h4>
              <p class="text-[10px] text-zinc-500">
                Qtd: {{ item.quantity }} • {{ item.selectedColor }}
              </p>
            </div>
            <span class="text-xs font-semibold text-white">
              {{ formatCurrency(item.product.price * item.quantity) }}
            </span>
          </div>
        </div>

        <!-- Cálculos de Frete e Taxas -->
        <div class="border-t border-zinc-900 pt-4 space-y-2.5 text-xs text-zinc-400">
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span class="text-white font-medium">{{ formatCurrency(cartStore.cartSubtotal) }}</span>
          </div>
          
          <!-- Desconto do Cupom -->
          <div v-if="cartStore.appliedCoupon" class="flex justify-between text-emerald-400 font-medium">
            <span class="flex items-center gap-1">
              Cupom ({{ cartStore.appliedCoupon.code }})
              <button type="button" @click="cartStore.removeCoupon()" class="text-[10px] text-zinc-500 hover:text-rose-400 cursor-pointer underline">Remover</button>
            </span>
            <span>- {{ formatCurrency(cartStore.couponDiscount) }}</span>
          </div>

          <div class="flex justify-between">
            <span>Frete</span>
            <span v-if="cartStore.shippingPrice === 0" class="text-emerald-400 font-bold uppercase text-[10px]">Grátis</span>
            <span v-else class="text-white font-medium">{{ formatCurrency(cartStore.shippingPrice) }}</span>
          </div>
          
          <!-- Input de Cupom no Checkout -->
          <div class="border-t border-zinc-900 pt-3 mt-1">
            <div v-if="!cartStore.appliedCoupon" class="flex gap-2">
              <input
                type="text"
                v-model="promoCode"
                placeholder="Cupom"
                class="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-zinc-100 placeholder-zinc-550 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                @keyup.enter="applyPromo"
              />
              <button
                type="button"
                @click="applyPromo"
                class="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer"
              >
                Aplicar
              </button>
            </div>
            <p v-if="!cartStore.appliedCoupon" class="text-[9px] text-zinc-500 mt-1">Experimente: EMPORIA10, SUPER50 ou FRETEGRATIS</p>
          </div>

          <div class="flex justify-between border-t border-zinc-900 pt-2.5 text-sm font-bold text-white">
            <span>Total a Pagar</span>
            <span class="text-indigo-400 text-base">{{ formatCurrency(cartStore.cartTotal) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
