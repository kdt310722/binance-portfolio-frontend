/**
 * Binance Portfolio Frontend - Type Definitions
 * @module types
 */

// ============================================================================
// REST API Types
// ============================================================================

/**
 * Generic API response wrapper for all REST endpoints
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: number;
  error?: string;
}

/**
 * Health check response data
 */
export interface HealthData {
  status: string;
  uptime: number;
  wsConnections: {
    userData: string;
    market: string;
  };
  lastSync: number;
}

/**
 * Individual asset/position in the portfolio
 */
export interface Asset {
  /** Asset ticker symbol, e.g. "BTC" */
  asset: string;
  /** Trading pair symbol, e.g. "BTCUSDT" */
  symbol: string;
  /** Current balance/quantity held */
  balance: number;
  /** Current value in quote currency (USDT) */
  value: number;
  /** Average buy price */
  avgBuyPrice: number;
  /** Current market price */
  currentPrice: number;
  /** Unrealized profit/loss in quote currency */
  unrealizedPnL: number;
  /** Unrealized profit/loss as percentage */
  unrealizedPnLPercent: number;
}

/**
 * Complete portfolio snapshot
 */
export interface Portfolio {
  /** Total portfolio value in quote currency (USDT) */
  totalValue: number;
  /** Total unrealized P&L in quote currency */
  totalUnrealizedPnL: number;
  /** Total unrealized P&L as percentage */
  totalUnrealizedPnLPercent: number;
  /** List of all assets in portfolio */
  assets: Asset[];
  /** Timestamp when this snapshot was taken */
  timestamp: number;
}

/**
 * Individual trade record
 */
export interface Trade {
  /** Unique trade ID */
  id: number;
  /** Trade execution timestamp (ms) */
  time: number;
  /** Trading pair symbol, e.g. "BTCUSDT" */
  symbol: string;
  /** Trade side */
  side: 'BUY' | 'SELL';
  /** Execution price */
  price: number;
  /** Quantity traded */
  qty: number;
  /** Quote quantity (price * qty) */
  quoteQty: number;
  /** Commission/fee paid */
  commission: number;
  /** Asset used to pay commission */
  commissionAsset: string;
  /** Average buy price after this trade (for tracking) */
  avgBuyPriceAfter?: number;
  /** Holding quantity after this trade */
  holdingQtyAfter?: number;
  /** Realized P&L from this trade (SELL trades only) */
  realizedPnL?: number | null;
  /** Cumulative realized P&L up to this trade */
  cumulativeRealizedPnL?: number;
  /** Asset in which P&L is denominated */
  pnlAsset?: string;
}

/**
 * Paginated trade history response
 */
export interface TradeHistoryResponse {
  trades: Trade[];
  pagination: {
    /** Total number of trades matching query */
    total: number;
    /** Number of trades per page */
    limit: number;
    /** Current offset */
    offset: number;
    /** Whether more trades exist */
    hasMore: boolean;
  };
}

/**
 * Options for fetching trade history
 */
export interface TradeHistoryOptions {
  /** Filter by trading pair symbol */
  symbol?: string;
  /** Sort order by time */
  sort?: 'asc' | 'desc';
  /** Number of trades to return */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
}

// ============================================================================
// WebSocket Types
// ============================================================================

/**
 * WebSocket message types
 */
export type WSMessageType = 'snapshot' | 'price_update' | 'trade' | 'pong';

/**
 * Generic WebSocket message wrapper
 */
export interface WSMessage<T = unknown> {
  type: WSMessageType;
  data: T;
  timestamp: number;
}

/**
 * WebSocket snapshot data - full portfolio update
 */
export interface WSSnapshotData extends Portfolio {}

/**
 * WebSocket price update data - single asset update
 */
export interface WSPriceUpdateData extends Asset {}

/**
 * WebSocket trade data - new trade notification
 */
export interface WSTradeData extends Trade {}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Type guard for WebSocket messages
 */
export function isWSMessage<T>(msg: unknown): msg is WSMessage<T> {
  return (
    typeof msg === 'object' &&
    msg !== null &&
    'type' in msg &&
    'data' in msg &&
    'timestamp' in msg
  );
}

/**
 * Type for WebSocket connection states
 */
export type WSConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';
