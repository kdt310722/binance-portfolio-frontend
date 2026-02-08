/**
 * WebSocket composable for Binance Portfolio real-time updates
 * 
 * Provides reactive WebSocket connection management with auto-reconnect,
 * heartbeat monitoring, and typed message handling.
 * 
 * @example
 * ```vue
 * <script setup>
 * import { useWebSocket } from '@/composables/useWebSocket';
 * 
 * const { status, portfolio, connect, onTrade } = useWebSocket();
 * 
 * onTrade((trade) => {
 *   console.log('New trade:', trade);
 * });
 * 
 * connect();
 * </script>
 * ```
 */

import { ref, computed, type Ref, type ComputedRef } from 'vue';
import type { 
  Portfolio, 
  Asset, 
  Trade, 
  WSMessage,
  WSSnapshotData, 
  WSPriceUpdateData, 
  WSTradeData 
} from '../types';

/** Connection status states */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';

/** Return type for useWebSocket composable */
export interface UseWebSocketReturn {
  /** Current connection status */
  status: Ref<ConnectionStatus>;
  /** Computed boolean for quick connection check */
  isConnected: ComputedRef<boolean>;
  /** Current portfolio state (updated from WS messages) */
  portfolio: Ref<Portfolio | null>;
  /** Manually initiate connection */
  connect: () => void;
  /** Manually disconnect and stop reconnection attempts */
  disconnect: () => void;
  /** Subscribe to price updates for specific assets */
  subscribe: (assets: string[]) => void;
  /** Unsubscribe from price updates for specific assets */
  unsubscribe: (assets: string[]) => void;
  /** Register callback for trade events */
  onTrade: (callback: (trade: Trade) => void) => void;
  /** Register callback for price update events */
  onPriceUpdate: (callback: (asset: Asset) => void) => void;
}

/** Heartbeat interval in milliseconds */
const HEARTBEAT_INTERVAL = 30_000;
/** Heartbeat timeout - connection considered dead if no pong received */
const HEARTBEAT_TIMEOUT = 10_000;
/** Initial reconnection delay */
const INITIAL_RECONNECT_DELAY = 1_000;
/** Maximum reconnection delay */
const MAX_RECONNECT_DELAY = 30_000;

/**
 * WebSocket composable for real-time portfolio updates
 * 
 * Features:
 * - Auto-reconnect with exponential backoff
 * - Heartbeat monitoring
 * - Typed message handling
 * - Event callback registration
 */
export function useWebSocket(): UseWebSocketReturn {
  // ============================================
  // State
  // ============================================
  
  /** WebSocket instance */
  let ws: WebSocket | null = null;
  
  /** Heartbeat interval ID */
  let heartbeatIntervalId: ReturnType<typeof setInterval> | null = null;
  
  /** Heartbeat timeout ID */
  let heartbeatTimeoutId: ReturnType<typeof setTimeout> | null = null;
  
  /** Reconnection timeout ID */
  let reconnectTimeoutId: ReturnType<typeof setTimeout> | null = null;
  
  /** Current reconnection delay */
  let currentReconnectDelay = INITIAL_RECONNECT_DELAY;
  
  /** Flag to prevent reconnection when manually disconnected */
  let shouldReconnect = true;
  
  /** Trade event callbacks */
  const tradeCallbacks: Array<(trade: Trade) => void> = [];
  
  /** Price update event callbacks */
  const priceUpdateCallbacks: Array<(asset: Asset) => void> = [];

  // ============================================
  // Reactive State
  // ============================================
  
  /** Connection status */
  const status = ref<ConnectionStatus>('disconnected');
  
  /** Computed connection check */
  const isConnected = computed(() => status.value === 'connected');
  
  /** Portfolio data */
  const portfolio = ref<Portfolio | null>(null);

  // ============================================
  // Internal Methods
  // ============================================

  /**
   * Log with prefix for easy debugging
   */
  function log(message: string, ...args: unknown[]): void {
    console.log(`[WS] ${message}`, ...args);
  }

  /**
   * Log error with prefix
   */
  function logError(message: string, ...args: unknown[]): void {
    console.error(`[WS] ${message}`, ...args);
  }

  /**
   * Clear all timers
   */
  function clearTimers(): void {
    if (heartbeatIntervalId) {
      clearInterval(heartbeatIntervalId);
      heartbeatIntervalId = null;
    }
    if (heartbeatTimeoutId) {
      clearTimeout(heartbeatTimeoutId);
      heartbeatTimeoutId = null;
    }
    if (reconnectTimeoutId) {
      clearTimeout(reconnectTimeoutId);
      reconnectTimeoutId = null;
    }
  }

  /**
   * Send a message through the WebSocket
   */
  function send(message: object): void {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    } else {
      log('Cannot send message, WebSocket not open');
    }
  }

  /**
   * Start heartbeat ping/pong mechanism
   */
  function startHeartbeat(): void {
    // Clear any existing heartbeat
    if (heartbeatIntervalId) {
      clearInterval(heartbeatIntervalId);
    }
    if (heartbeatTimeoutId) {
      clearTimeout(heartbeatTimeoutId);
    }

    heartbeatIntervalId = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        log('Sending ping');
        send({ type: 'ping' });
        
        // Set timeout for pong response
        heartbeatTimeoutId = setTimeout(() => {
          logError('Heartbeat timeout - no pong received');
          // Force close and reconnect
          if (ws) {
            ws.close();
          }
        }, HEARTBEAT_TIMEOUT);
      }
    }, HEARTBEAT_INTERVAL);
  }

  /**
   * Handle pong response - clear timeout
   */
  function handlePong(): void {
    log('Received pong');
    if (heartbeatTimeoutId) {
      clearTimeout(heartbeatTimeoutId);
      heartbeatTimeoutId = null;
    }
  }

  /**
   * Handle snapshot message - full portfolio update
   * @param data - Full portfolio snapshot data
   */
  function handleSnapshot(data: WSSnapshotData): void {
    log('Received snapshot', data);
    portfolio.value = data;
  }

  /**
   * Handle price update message - update single asset
   * @param data - Updated asset data
   */
  function handlePriceUpdate(data: WSPriceUpdateData): void {
    log('Received price update', data.symbol);
    
    if (portfolio.value) {
      const index = portfolio.value.assets.findIndex(
        (a) => a.symbol === data.symbol
      );
      
      if (index !== -1) {
        // Update existing asset
        portfolio.value.assets[index] = data;
      } else {
        // Add new asset
        portfolio.value.assets.push(data);
      }
      
      // Recalculate portfolio totals
      recalculatePortfolioTotals();
    }
    
    // Emit to callbacks
    priceUpdateCallbacks.forEach((cb) => cb(data));
  }

  /**
   * Recalculate portfolio totals after asset updates
   */
  function recalculatePortfolioTotals(): void {
    if (!portfolio.value) return;
    
    const assets = portfolio.value.assets;
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const totalCost = assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.balance), 0);
    const totalUnrealizedPnL = totalValue - totalCost;
    const totalUnrealizedPnLPercent = totalCost > 0 ? (totalUnrealizedPnL / totalCost) * 100 : 0;
    
    portfolio.value.totalValue = totalValue;
    portfolio.value.totalUnrealizedPnL = totalUnrealizedPnL;
    portfolio.value.totalUnrealizedPnLPercent = totalUnrealizedPnLPercent;
    portfolio.value.timestamp = Date.now();
  }

  /**
   * Handle trade message - emit to callbacks
   * @param data - Trade data
   */
  function handleTrade(data: WSTradeData): void {
    log('Received trade', data);
    tradeCallbacks.forEach((cb) => cb(data));
  }

  /**
   * Parse and route incoming WebSocket message
   */
  function handleMessage(event: MessageEvent): void {
    try {
      const message = JSON.parse(event.data) as WSMessage;
      
      switch (message.type) {
        case 'snapshot':
          handleSnapshot(message.data as WSSnapshotData);
          break;
        case 'price_update':
          handlePriceUpdate(message.data as WSPriceUpdateData);
          break;
        case 'trade':
          handleTrade(message.data as WSTradeData);
          break;
        case 'pong':
          handlePong();
          break;
        default:
          log('Unknown message type:', message.type);
      }
    } catch (error) {
      logError('Failed to parse message:', error);
    }
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  function scheduleReconnect(): void {
    if (!shouldReconnect) {
      log('Reconnection disabled');
      return;
    }
    
    status.value = 'reconnecting';
    log(`Scheduling reconnect in ${currentReconnectDelay}ms`);
    
    reconnectTimeoutId = setTimeout(() => {
      connect();
      // Increase delay for next attempt (exponential backoff)
      currentReconnectDelay = Math.min(currentReconnectDelay * 2, MAX_RECONNECT_DELAY);
    }, currentReconnectDelay);
  }

  // ============================================
  // Public Methods
  // ============================================

  /**
   * Connect to the WebSocket server
   * 
   * Uses VITE_WS_URL environment variable for the server URL.
   * Automatically sets up event handlers and starts heartbeat.
   */
  function connect(): void {
    // Clean up existing connection
    if (ws) {
      ws.close();
      ws = null;
    }
    
    clearTimers();
    shouldReconnect = true;
    
    const wsUrl = import.meta.env.VITE_WS_URL;
    if (!wsUrl) {
      logError('VITE_WS_URL environment variable not set');
      status.value = 'disconnected';
      return;
    }
    
    log(`Connecting to ${wsUrl}`);
    status.value = 'connecting';
    
    try {
      ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        log('Connected');
        status.value = 'connected';
        currentReconnectDelay = INITIAL_RECONNECT_DELAY; // Reset backoff
        startHeartbeat();
      };
      
      ws.onmessage = handleMessage;
      
      ws.onerror = (event) => {
        logError('WebSocket error:', event);
      };
      
      ws.onclose = (event) => {
        log(`Connection closed: code=${event.code}, reason=${event.reason}`);
        clearTimers();
        ws = null;
        
        if (shouldReconnect) {
          scheduleReconnect();
        } else {
          status.value = 'disconnected';
        }
      };
    } catch (error) {
      logError('Failed to create WebSocket:', error);
      status.value = 'disconnected';
      scheduleReconnect();
    }
  }

  /**
   * Disconnect from the WebSocket server
   * 
   * Clears all timers and prevents auto-reconnection.
   */
  function disconnect(): void {
    log('Disconnecting');
    shouldReconnect = false;
    clearTimers();
    
    if (ws) {
      ws.close();
      ws = null;
    }
    
    status.value = 'disconnected';
  }

  /**
   * Subscribe to price updates for specific assets
   * 
   * @param assets - Array of asset symbols to subscribe to (e.g., ['BTCUSDT', 'ETHUSDT'])
   */
  function subscribe(assets: string[]): void {
    if (assets.length === 0) {
      log('No assets to subscribe');
      return;
    }
    
    log('Subscribing to:', assets);
    send({ type: 'subscribe', assets });
  }

  /**
   * Unsubscribe from price updates for specific assets
   * 
   * @param assets - Array of asset symbols to unsubscribe from
   */
  function unsubscribe(assets: string[]): void {
    if (assets.length === 0) {
      log('No assets to unsubscribe');
      return;
    }
    
    log('Unsubscribing from:', assets);
    send({ type: 'unsubscribe', assets });
  }

  /**
   * Register a callback for trade events
   * 
   * @param callback - Function to call when a trade event is received
   */
  function onTrade(callback: (trade: Trade) => void): void {
    tradeCallbacks.push(callback);
  }

  /**
   * Register a callback for price update events
   * 
   * @param callback - Function to call when a price update is received
   */
  function onPriceUpdate(callback: (asset: Asset) => void): void {
    priceUpdateCallbacks.push(callback);
  }

  // ============================================
  // Return Public Interface
  // ============================================

  return {
    status,
    isConnected,
    portfolio,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    onTrade,
    onPriceUpdate,
  };
}

export default useWebSocket;
