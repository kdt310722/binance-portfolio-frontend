<script setup lang="ts">
// Skeleton loader for overview cards with pulsing animation
</script>

<template>
  <div class="bg-[#16171a] border border-[#2a2b30] rounded-xl p-6 shadow-lg shadow-black/20">
    <div class="animate-pulse space-y-4">
      <!-- Header row -->
      <div class="flex items-center justify-between">
        <div class="h-4 w-24 bg-[#2a2b30] rounded" />
        <div class="h-4 w-4 bg-[#2a2b30] rounded" />
      </div>

      <!-- Main value -->
      <div class="h-8 w-32 bg-[#2a2b30] rounded" />

      <!-- Secondary info -->
      <div class="flex items-center gap-2">
        <div class="h-4 w-16 bg-[#2a2b30] rounded" />
        <div class="h-4 w-12 bg-[#2a2b30] rounded" />
      </div>
    </div>
  </div>
</template>
