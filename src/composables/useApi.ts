/**
 * Vue Composables for API Integration
 * @module composables/useApi
 */

import { ref, type Ref, shallowRef } from 'vue';
import type {
  HealthData,
  Portfolio,
  TradeHistoryResponse,
  TradeHistoryOptions,
} from '../types';
import {
  getHealth,
  getPortfolio,
  getTradeHistory,
  ApiError,
} from '../services/api';

/**
 * Generic composable state interface
 */
export interface UseApiState<T> {
  /** Reactive data from API */
  data: Ref<T | null>;
  /** Loading state */
  loading: Ref<boolean>;
  /** Error message if request failed */
  error: Ref<string | null>;
  /** Execute the API request */
  execute: () => Promise<T | null>;
  /** Reset state to initial values */
  reset: () => void;
}

/**
 * Generic API composable factory
 * Creates a composable with loading, error, and data state management
 * @param fetcher - Async function that fetches data
 * @returns Composable state and execute function
 */
function useApiRequest<T, Args extends unknown[] = []>(
  fetcher: (...args: Args) => Promise<T>
): UseApiState<T> & { execute: (...args: Args) => Promise<T | null> } {
  const data = shallowRef<T | null>(null) as Ref<T | null>;
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function execute(...args: Args): Promise<T | null> {
    loading.value = true;
    error.value = null;

    try {
      const result = await fetcher(...args);
      data.value = result;
      return result;
    } catch (err) {
      if (err instanceof ApiError) {
        error.value = err.message;
      } else if (err instanceof Error) {
        error.value = err.message;
      } else {
        error.value = 'An unknown error occurred';
      }
      return null;
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    data.value = null;
    loading.value = false;
    error.value = null;
  }

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
}

/**
 * Composable for fetching and managing health data
 * @returns Reactive state and execute function for health endpoint
 * @example
 * ```vue
 * <script setup>
 * import { useHealth } from '@/composables/useApi';
 * 
 * const { data: health, loading, error, execute } = useHealth();
 * 
 * onMounted(() => execute());
 * </script>
 * 
 * <template>
 *   <div v-if="loading">Loading...</div>
 *   <div v-else-if="error">{{ error }}</div>
 *   <div v-else-if="health">Status: {{ health.status }}</div>
 * </template>
 * ```
 */
export function useHealth(): UseApiState<HealthData> {
  return useApiRequest(getHealth);
}

/**
 * Composable for fetching and managing portfolio data
 * @returns Reactive state and execute function for portfolio endpoint
 * @example
 * ```vue
 * <script setup>
 * import { usePortfolio } from '@/composables/useApi';
 * 
 * const { data: portfolio, loading, error, execute } = usePortfolio();
 * 
 * onMounted(() => execute());
 * 
 * // Refresh every 30 seconds
 * const interval = setInterval(execute, 30000);
 * onUnmounted(() => clearInterval(interval));
 * </script>
 * ```
 */
export function usePortfolio(): UseApiState<Portfolio> {
  return useApiRequest(getPortfolio);
}

/**
 * Composable for fetching and managing trade history
 * @returns Reactive state and execute function for trade history endpoint
 * @example
 * ```vue
 * <script setup>
 * import { useTradeHistory } from '@/composables/useApi';
 * 
 * const { data: history, loading, error, execute } = useTradeHistory();
 * 
 * // Fetch with options
 * execute({ symbol: 'BTCUSDT', limit: 50, sort: 'desc' });
 * 
 * // Load more (pagination)
 * function loadMore() {
 *   if (history.value?.pagination.hasMore) {
 *     execute({ 
 *       offset: history.value.pagination.offset + history.value.pagination.limit 
 *     });
 *   }
 * }
 * </script>
 * ```
 */
export function useTradeHistory(): UseApiState<TradeHistoryResponse> & {
  execute: (options?: TradeHistoryOptions) => Promise<TradeHistoryResponse | null>;
} {
  return useApiRequest(getTradeHistory);
}

// Re-export ApiError for convenience
export { ApiError };
