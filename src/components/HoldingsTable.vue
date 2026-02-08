<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Asset } from '../types';
import { formatCurrency, formatPercent, formatNumber } from '../utils/formatters';

// ============================================================================
// Props
// ============================================================================

interface Props {
  assets: Asset[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

// ============================================================================
// Sorting
// ============================================================================

type SortField = 'asset' | 'balance' | 'avgBuyPrice' | 'currentPrice' | 'value' | 'pnl';
type SortDirection = 'asc' | 'desc';

const sortField = ref<SortField>('value');
const sortDirection = ref<SortDirection>('desc');

function toggleSort(field: SortField) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortField.value = field;
    sortDirection.value = 'desc';
  }
}

const sortedAssets = computed(() => {
  const sorted = [...props.assets].sort((a, b) => {
    let comparison = 0;

    switch (sortField.value) {
      case 'asset':
        comparison = a.asset.localeCompare(b.asset);
        break;
      case 'balance':
        comparison = a.balance - b.balance;
        break;
      case 'avgBuyPrice':
        comparison = a.avgBuyPrice - b.avgBuyPrice;
        break;
      case 'currentPrice':
        comparison = a.currentPrice - b.currentPrice;
        break;
      case 'value':
        comparison = a.value - b.value;
        break;
      case 'pnl':
        comparison = a.unrealizedPnL - b.unrealizedPnL;
        break;
    }

    return sortDirection.value === 'asc' ? comparison : -comparison;
  });

  return sorted;
});

// ============================================================================
// Price Flash Animation
// ============================================================================

const flashingAssets = ref<Set<string>>(new Set());
const previousPrices = ref<Map<string, number>>(new Map());

watch(
  () => props.assets,
  (newAssets) => {
    newAssets.forEach((asset) => {
      const prevPrice = previousPrices.value.get(asset.symbol);
      if (prevPrice !== undefined && prevPrice !== asset.currentPrice) {
        // Price changed, trigger flash
        flashingAssets.value.add(asset.symbol);
        setTimeout(() => {
          flashingAssets.value.delete(asset.symbol);
        }, 500);
      }
      previousPrices.value.set(asset.symbol, asset.currentPrice);
    });
  },
  { deep: true }
);

// ============================================================================
// Asset Icon Color
// ============================================================================

function getAssetColor(assetName: string): string {
  // Generate a consistent color from the asset name
  let hash = 0;
  for (let i = 0; i < assetName.length; i++) {
    hash = assetName.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Generate HSL color with good saturation and lightness
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 65%, 55%)`;
}

// ============================================================================
// Column Headers
// ============================================================================

const columns: { field: SortField; label: string; align: 'left' | 'right' }[] = [
  { field: 'asset', label: 'Asset', align: 'left' },
  { field: 'balance', label: 'Balance', align: 'right' },
  { field: 'avgBuyPrice', label: 'Avg Buy Price', align: 'right' },
  { field: 'currentPrice', label: 'Current Price', align: 'right' },
  { field: 'value', label: 'Value', align: 'right' },
  { field: 'pnl', label: 'PnL', align: 'right' },
];
</script>

<template>
  <div class="bg-[#16171a] border border-[#2a2b30] rounded-xl overflow-hidden shadow-lg shadow-black/20">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-2 border-[#2a2b30] border-t-yellow-500"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!assets.length" class="flex flex-col items-center justify-center py-12 text-[#71717a]">
      <svg class="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
      <p class="text-sm">No holdings found</p>
    </div>

    <!-- Desktop Table View -->
    <table v-else class="w-full hidden md:table">
      <thead>
        <tr class="bg-[#1e1f23]">
          <th
            v-for="col in columns"
            :key="col.field"
            @click="toggleSort(col.field)"
            class="px-6 py-3 text-[#71717a] text-sm font-medium cursor-pointer hover:text-white transition-colors select-none"
            :class="col.align === 'right' ? 'text-right' : 'text-left'"
          >
            <div class="flex items-center gap-1" :class="col.align === 'right' ? 'justify-end' : ''">
              <span>{{ col.label }}</span>
              <svg
                v-if="sortField === col.field"
                class="w-4 h-4 transition-transform"
                :class="sortDirection === 'asc' ? 'rotate-180' : ''"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="asset in sortedAssets"
          :key="asset.symbol"
          class="border-b border-[#2a2b30] hover:bg-[#1e1f23]/50 transition-colors"
        >
          <!-- Asset Column -->
          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              <!-- Icon -->
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                :style="{ backgroundColor: getAssetColor(asset.asset) }"
              >
                {{ asset.asset.charAt(0) }}
              </div>
              <!-- Symbol Info -->
              <div>
                <div class="font-medium text-white">{{ asset.asset }}</div>
                <div class="text-xs text-[#71717a]">{{ asset.symbol }}</div>
              </div>
            </div>
          </td>

          <!-- Balance Column -->
          <td class="px-6 py-4 text-right text-white">
            {{ formatNumber(asset.balance, 6) }}
          </td>

          <!-- Avg Buy Price Column -->
          <td class="px-6 py-4 text-right text-white">
            {{ formatCurrency(asset.avgBuyPrice) }}
          </td>

          <!-- Current Price Column -->
          <td
            class="px-6 py-4 text-right text-white transition-colors"
            :class="flashingAssets.has(asset.symbol) ? 'bg-yellow-500/20' : ''"
          >
            {{ formatCurrency(asset.currentPrice) }}
          </td>

          <!-- Value Column -->
          <td class="px-6 py-4 text-right text-white font-medium">
            {{ formatCurrency(asset.value) }}
          </td>

          <!-- PnL Column -->
          <td class="px-6 py-4 text-right">
            <div
              :class="asset.unrealizedPnL >= 0 ? 'text-green-500' : 'text-red-500'"
            >
              <div class="font-medium">{{ formatCurrency(asset.unrealizedPnL) }}</div>
              <div class="text-xs">{{ formatPercent(asset.unrealizedPnLPercent) }}</div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Mobile Card View -->
    <div v-if="!loading && assets.length" class="md:hidden divide-y divide-[#2a2b30]">
      <div
        v-for="asset in sortedAssets"
        :key="asset.symbol"
        class="p-4 hover:bg-[#1e1f23]/50 transition-colors"
      >
        <!-- Header Row -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-3">
            <!-- Icon -->
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
              :style="{ backgroundColor: getAssetColor(asset.asset) }"
            >
              {{ asset.asset.charAt(0) }}
            </div>
            <!-- Symbol Info -->
            <div>
              <div class="font-medium text-white">{{ asset.asset }}</div>
              <div class="text-xs text-[#71717a]">{{ asset.symbol }}</div>
            </div>
          </div>
          <!-- PnL Badge -->
          <div
            class="text-right"
            :class="asset.unrealizedPnL >= 0 ? 'text-green-500' : 'text-red-500'"
          >
            <div class="font-medium">{{ formatPercent(asset.unrealizedPnLPercent) }}</div>
          </div>
        </div>

        <!-- Details Grid -->
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div class="text-[#71717a]">Balance</div>
            <div class="text-white">{{ formatNumber(asset.balance, 6) }}</div>
          </div>
          <div class="text-right">
            <div class="text-[#71717a]">Value</div>
            <div class="text-white font-medium">{{ formatCurrency(asset.value) }}</div>
          </div>
          <div>
            <div class="text-[#71717a]">Avg Buy</div>
            <div class="text-white">{{ formatCurrency(asset.avgBuyPrice) }}</div>
          </div>
          <div
            class="text-right transition-colors"
            :class="flashingAssets.has(asset.symbol) ? 'bg-yellow-500/20 rounded' : ''"
          >
            <div class="text-[#71717a]">Current</div>
            <div class="text-white">{{ formatCurrency(asset.currentPrice) }}</div>
          </div>
          <div class="col-span-2 pt-2 border-t border-[#2a2b30]">
            <div class="flex justify-between items-center">
              <span class="text-[#71717a]">Unrealized PnL</span>
              <span
                class="font-medium"
                :class="asset.unrealizedPnL >= 0 ? 'text-green-500' : 'text-red-500'"
              >
                {{ formatCurrency(asset.unrealizedPnL) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Price flash animation */
@keyframes price-flash {
  0% {
    background-color: rgba(234, 179, 8, 0.3);
  }
  100% {
    background-color: transparent;
  }
}

.price-flash {
  animation: price-flash 0.5s ease-out;
}
</style>
