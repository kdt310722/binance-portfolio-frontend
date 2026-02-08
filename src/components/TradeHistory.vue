<script setup lang="ts">
import { computed } from 'vue';
import type { Trade } from '../types';
import { formatDateTime, formatNumber } from '../utils/formatters';

interface Props {
  trades: Trade[];
  loading?: boolean;
  hasMore?: boolean;
  total?: number;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  hasMore: false,
  total: 0,
});

const emit = defineEmits<{
  loadMore: [];
}>();

const displayCount = computed(() => {
  if (props.total && props.total > props.trades.length) {
    return `${props.trades.length} of ${props.total}`;
  }
  return props.trades.length.toString();
});

function handleLoadMore() {
  emit('loadMore');
}
</script>

<template>
  <div class="bg-[#16171a] border border-[#2a2b30] rounded-xl overflow-hidden shadow-lg shadow-black/20">
    <!-- Section Header -->
    <div class="px-6 py-4 border-b border-[#2a2b30]">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-white">Trade History</h2>
        <span class="text-sm text-[#71717a]">{{ displayCount }} trades</span>
      </div>
    </div>

    <!-- Desktop Table View -->
    <div class="hidden md:block overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="bg-[#1e1f23]">
            <th class="px-6 py-3 text-left text-[#71717a] text-sm font-medium">Time</th>
            <th class="px-6 py-3 text-left text-[#71717a] text-sm font-medium">Pair</th>
            <th class="px-6 py-3 text-left text-[#71717a] text-sm font-medium">Side</th>
            <th class="px-6 py-3 text-right text-[#71717a] text-sm font-medium">Price</th>
            <th class="px-6 py-3 text-right text-[#71717a] text-sm font-medium">Quantity</th>
            <th class="px-6 py-3 text-right text-[#71717a] text-sm font-medium">Total</th>
            <th class="px-6 py-3 text-right text-[#71717a] text-sm font-medium">Realized PnL</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="trade in trades"
            :key="trade.id"
            class="border-b border-[#2a2b30] hover:bg-[#1e1f23]/50 transition-colors"
          >
            <td class="px-6 py-3 text-sm text-[#a1a1aa]">
              {{ formatDateTime(trade.time) }}
            </td>
            <td class="px-6 py-3 text-sm text-white font-medium">
              {{ trade.symbol }}
            </td>
            <td class="px-6 py-3 text-sm">
              <span
                :class="[
                  'px-2 py-0.5 rounded text-xs font-medium',
                  trade.side === 'BUY'
                    ? 'text-green-500 bg-green-500/10'
                    : 'text-red-500 bg-red-500/10'
                ]"
              >
                {{ trade.side }}
              </span>
            </td>
            <td class="px-6 py-3 text-sm text-white text-right">
              {{ formatNumber(trade.price) }}
            </td>
            <td class="px-6 py-3 text-sm text-white text-right">
              {{ formatNumber(trade.qty) }}
            </td>
            <td class="px-6 py-3 text-sm text-white text-right">
              {{ formatNumber(trade.quoteQty, 2) }}
            </td>
            <td class="px-6 py-3 text-sm text-right">
              <template v-if="trade.side === 'SELL' && trade.realizedPnL != null">
                <span
                  :class="trade.realizedPnL >= 0 ? 'text-green-500' : 'text-red-500'"
                >
                  {{ trade.realizedPnL >= 0 ? '+' : '' }}{{ formatNumber(trade.realizedPnL, 2) }}
                </span>
              </template>
              <span v-else class="text-[#52525b]">—</span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State (Desktop) -->
      <div v-if="!loading && trades.length === 0" class="px-6 py-12 text-center">
        <div class="text-[#52525b] text-sm">No trades found</div>
      </div>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden">
      <div v-if="!loading && trades.length === 0" class="px-6 py-12 text-center">
        <div class="text-[#52525b] text-sm">No trades found</div>
      </div>

      <div
        v-for="trade in trades"
        :key="trade.id"
        class="px-4 py-4 border-b border-[#2a2b30]"
      >
        <!-- Row 1: Symbol, Side, Time -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="text-white font-medium">{{ trade.symbol }}</span>
            <span
              :class="[
                'px-2 py-0.5 rounded text-xs font-medium',
                trade.side === 'BUY'
                  ? 'text-green-500 bg-green-500/10'
                  : 'text-red-500 bg-red-500/10'
              ]"
            >
              {{ trade.side }}
            </span>
          </div>
          <span class="text-xs text-[#71717a]">{{ formatDateTime(trade.time) }}</span>
        </div>

        <!-- Row 2: Price & Quantity -->
        <div class="grid grid-cols-2 gap-4 mb-2">
          <div>
            <div class="text-xs text-[#71717a] mb-0.5">Price</div>
            <div class="text-sm text-white">{{ formatNumber(trade.price) }}</div>
          </div>
          <div>
            <div class="text-xs text-[#71717a] mb-0.5">Quantity</div>
            <div class="text-sm text-white">{{ formatNumber(trade.qty) }}</div>
          </div>
        </div>

        <!-- Row 3: Total & PnL -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <div class="text-xs text-[#71717a] mb-0.5">Total</div>
            <div class="text-sm text-white">{{ formatNumber(trade.quoteQty, 2) }}</div>
          </div>
          <div v-if="trade.side === 'SELL' && trade.realizedPnL != null">
            <div class="text-xs text-[#71717a] mb-0.5">Realized PnL</div>
            <div
              class="text-sm"
              :class="trade.realizedPnL >= 0 ? 'text-green-500' : 'text-red-500'"
            >
              {{ trade.realizedPnL >= 0 ? '+' : '' }}{{ formatNumber(trade.realizedPnL, 2) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Spinner -->
    <div v-if="loading" class="px-6 py-8 flex items-center justify-center">
      <svg
        class="animate-spin h-6 w-6 text-[#71717a]"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>

    <!-- Load More Button -->
    <div v-if="hasMore && !loading && trades.length > 0" class="px-6 py-4 border-t border-[#2a2b30]">
      <button
        @click="handleLoadMore"
        class="w-full py-2.5 px-4 bg-[#1e1f23] hover:bg-[#2a2b30] text-[#a1a1aa] hover:text-white text-sm font-medium rounded-lg transition-colors"
      >
        Load More
      </button>
    </div>
  </div>
</template>
