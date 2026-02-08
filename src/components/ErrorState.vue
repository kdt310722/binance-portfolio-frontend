<script setup lang="ts">
interface Props {
  message: string
}

defineProps<Props>()

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 px-4">
    <!-- Error Icon -->
    <div class="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
      <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    </div>

    <!-- Error Message -->
    <p class="text-[#f5f5f7] text-center mb-2 font-medium">Something went wrong</p>
    <p class="text-[#a1a1aa] text-sm text-center mb-6 max-w-md">{{ message }}</p>

    <!-- Retry Button -->
    <button
      @click="emit('retry')"
      class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
    >
      Try Again
    </button>
  </div>
</template>
