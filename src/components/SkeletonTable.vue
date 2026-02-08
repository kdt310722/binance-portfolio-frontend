<script setup lang="ts">
interface Props {
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  rows: 5
})
</script>

<template>
  <div class="bg-[#16171a] border border-[#2a2b30] rounded-xl overflow-hidden shadow-lg shadow-black/20">
    <!-- Table Header Skeleton -->
    <div class="px-6 py-4 border-b border-[#2a2b30]">
      <div class="animate-pulse flex items-center gap-4">
        <div class="h-4 w-20 bg-[#2a2b30] rounded" />
        <div class="h-4 w-16 bg-[#2a2b30] rounded ml-auto" />
        <div class="h-4 w-16 bg-[#2a2b30] rounded" />
        <div class="h-4 w-20 bg-[#2a2b30] rounded" />
      </div>
    </div>

    <!-- Table Rows Skeleton -->
    <div class="divide-y divide-[#2a2b30]">
      <div
        v-for="i in props.rows"
        :key="i"
        class="px-6 py-4"
      >
        <div class="animate-pulse flex items-center gap-4">
          <!-- Asset info -->
          <div class="flex items-center gap-3 flex-1">
            <div class="w-8 h-8 bg-[#2a2b30] rounded-full" />
            <div class="space-y-2">
              <div class="h-4 w-16 bg-[#2a2b30] rounded" />
              <div class="h-3 w-12 bg-[#2a2b30] rounded" />
            </div>
          </div>

          <!-- Balance -->
          <div class="h-4 w-20 bg-[#2a2b30] rounded" />

          <!-- Price -->
          <div class="h-4 w-16 bg-[#2a2b30] rounded" />

          <!-- Value -->
          <div class="h-4 w-24 bg-[#2a2b30] rounded" />
        </div>
      </div>
    </div>
  </div>
</template>
