<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 antialiased">
    <!-- Barra de Navegação Simples para Teste -->
    <header class="border-b border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <h1 class="text-xl font-black tracking-tight text-indigo-400">EMPORIA</h1>
        <span
          class="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20"
        >
          Tailwind v4 Online
        </span>
      </div>
    </header>

    <!-- Área de Conteúdo Principal gerenciada pelo Vue Router -->
    <main class="flex-1 p-6">
      <RouterView />
    </main>
  </div>
</template>
