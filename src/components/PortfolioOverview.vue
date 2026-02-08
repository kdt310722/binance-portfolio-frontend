<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { formatCurrency, formatPercent, formatRelativeTime } from '../utils/formatters';

interface Props {
  totalValue: number;
  totalUnrealizedPnL: number;
  totalUnrealizedPnLPercent: number;
  timestamp: number;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

// Reactive relative time that updates every second
const relativeTime = ref('');
let intervalId: number | undefined;

const updateRelativeTime = () => {
  relativeTime.value = formatRelativeTime(props.timestamp);
};

onMounted(() => {
  updateRelativeTime();
  intervalId = window.setInterval(updateRelativeTime, 1000);
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
});

// Computed properties for formatting
const formattedTotalValue = computed(() => formatCurrency(props.totalValue));

const formattedPnL = computed(() => formatCurrency(props.totalUnrealizedPnL));

const formattedPnLPercent = computed(() => formatPercent(props.totalUnrealizedPnLPercent));

const isProfitable = computed(() => props.totalUnrealizedPnL >= 0);

const pnlColorClass = computed(() => 
  isProfitable.value ? 'text-green-500' : 'text-red-500'
);

const pnlBgClass = computed(() =>
  isProfitable.value ? 'bg-green-500/10' : 'bg-red-500/10'
);
</script>

<template>
  <div class="bg-[#16171a] border border-[#2a2b30] rounded-xl p-6 shadow-lg shadow-black/20">
    <!-- Loading State -->
    <template v-if="loading">
      <div class="animate-pulse space-y-4">
        <div class="h-4 bg-[#2a2b30] rounded w-24"></div>
        <div class="h-10 bg-[#2a2b30] rounded w-48"></div>
        <div class="h-6 bg-[#2a2b30] rounded w-36"></div>
        <div class="h-3 bg-[#2a2b30] rounded w-20"></div>
      </div>
    </template>

    <!-- Content -->
    <template v-else>
      <!-- Header -->
      <div class="flex items-center justify-between mb-2">
        <h2 class="text-sm font-medium text-[#8e8e93] uppercase tracking-wide">
          Portfolio Value
        </h2>
        <div class="flex items-center gap-1.5 text-xs text-[#636366]">
          <svg 
            class="w-3 h-3" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>Updated {{ relativeTime }}</span>
        </div>
      </div>

      <!-- Total Value -->
      <div class="mb-4">
        <span class="text-3xl font-bold text-[#f5f5f7]">
          {{ formattedTotalValue }}
        </span>
      </div>

      <!-- Unrealized PnL -->
      <div class="flex items-center gap-3">
        <div 
          :class="[
            'flex items-center gap-2 px-3 py-1.5 rounded-lg',
            pnlBgClass
          ]"
        >
          <!-- Arrow Icon -->
          <svg 
            :class="['w-4 h-4', pnlColorClass]"
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              v-if="isProfitable"
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
            <path 
              v-else
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>

          <!-- PnL Value -->
          <span :class="['font-semibold', pnlColorClass]">
            {{ formattedPnL }}
          </span>

          <!-- PnL Percentage -->
          <span :class="['text-sm font-medium', pnlColorClass]">
            ({{ formattedPnLPercent }})
          </span>
        </div>

        <!-- Label -->
        <span class="text-xs text-[#636366]">
          Unrealized PnL
        </span>
      </div>
    </template>
  </div>
</template>
