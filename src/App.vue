<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import PortfolioOverview from './components/PortfolioOverview.vue'
import HoldingsTable from './components/HoldingsTable.vue'
import TradeHistory from './components/TradeHistory.vue'
import SkeletonCard from './components/SkeletonCard.vue'
import SkeletonTable from './components/SkeletonTable.vue'
import ErrorState from './components/ErrorState.vue'
import { useWebSocket } from './composables/useWebSocket'
import { useTradeHistory } from './composables/useApi'
import type { Trade } from './types'

// WebSocket connection
const { 
  status: wsStatus, 
  portfolio, 
  connect, 
  disconnect,
  onTrade 
} = useWebSocket()

// Trade history (REST API with pagination)
const { 
  data: tradeHistoryData, 
  loading: tradesLoading, 
  error: tradesError, 
  execute: fetchTrades 
} = useTradeHistory()

// Local state
const trades = ref<Trade[]>([])
const tradesOffset = ref(0)
const tradesLimit = 20

// Fetch trade history
async function loadTrades(reset = false) {
  if (reset) {
    tradesOffset.value = 0
    trades.value = []
  }
  
  await fetchTrades({ 
    limit: tradesLimit, 
    offset: tradesOffset.value,
    sort: 'desc'
  })
}

// Load more trades
function loadMoreTrades() {
  if (tradeHistoryData.value?.pagination.hasMore) {
    tradesOffset.value += tradesLimit
    loadTrades()
  }
}

// Watch for trade history data updates
watch(tradeHistoryData, (data) => {
  if (data) {
    if (tradesOffset.value === 0) {
      trades.value = data.trades
    } else {
      trades.value = [...trades.value, ...data.trades]
    }
  }
})

// Handle new trades from WebSocket
onTrade((trade) => {
  // Prepend new trade to the list
  trades.value = [trade, ...trades.value]
})

// Lifecycle
onMounted(() => {
  connect()
  loadTrades(true)
})

onUnmounted(() => {
  disconnect()
})

// Retry handler
function handleRetry() {
  loadTrades(true)
}
</script>

<template>
  <div class="min-h-screen bg-[#0d0d0f]">
    <AppHeader :status="wsStatus" />
    
    <main class="pt-20 px-4 pb-8 max-w-7xl mx-auto space-y-6">
      <!-- Portfolio Overview Section -->
      <section>
        <SkeletonCard v-if="!portfolio" />
        <PortfolioOverview
          v-else
          :total-value="portfolio.totalValue"
          :total-unrealized-pn-l="portfolio.totalUnrealizedPnL"
          :total-unrealized-pn-l-percent="portfolio.totalUnrealizedPnLPercent"
          :timestamp="portfolio.timestamp"
        />
      </section>

      <!-- Holdings Section -->
      <section>
        <h2 class="text-lg font-semibold text-white mb-4">Holdings</h2>
        <SkeletonTable v-if="!portfolio" :rows="3" />
        <HoldingsTable
          v-else
          :assets="portfolio.assets"
          :loading="false"
        />
      </section>

      <!-- Trade History Section -->
      <section>
        <ErrorState 
          v-if="tradesError" 
          :message="tradesError" 
          @retry="handleRetry" 
        />
        <TradeHistory
          v-else
          :trades="trades"
          :loading="tradesLoading"
          :has-more="tradeHistoryData?.pagination.hasMore ?? false"
          :total="tradeHistoryData?.pagination.total ?? 0"
          @load-more="loadMoreTrades"
        />
      </section>
    </main>
  </div>
</template>
