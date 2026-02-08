<script setup lang="ts">
type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting'

interface Props {
  status: ConnectionStatus
}

const props = defineProps<Props>()

const statusConfig = {
  connecting: { color: 'bg-yellow-500', text: 'Connecting...', animate: true },
  connected: { color: 'bg-green-500', text: 'Connected', animate: false },
  disconnected: { color: 'bg-red-500', text: 'Disconnected', animate: false },
  reconnecting: { color: 'bg-yellow-500', text: 'Reconnecting...', animate: true }
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 h-16 bg-[#16171a] border-b border-[#2a2b30]">
    <div class="h-full max-w-7xl mx-auto px-4 flex items-center justify-between">
      <!-- Logo / App Name -->
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <h1 class="text-[#f5f5f7] text-lg font-semibold">Portfolio Tracker</h1>
      </div>

      <!-- Connection Status -->
      <div class="flex items-center gap-2">
        <span
          :class="[
            'w-2.5 h-2.5 rounded-full',
            statusConfig[props.status].color,
            statusConfig[props.status].animate ? 'animate-pulse' : ''
          ]"
        />
        <span class="text-sm text-[#a1a1aa]">
          {{ statusConfig[props.status].text }}
        </span>
      </div>
    </div>
  </header>
</template>
