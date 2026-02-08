/**
 * Binance Portfolio API Service
 * @module services/api
 */

import type {
  ApiResponse,
  HealthData,
  Portfolio,
  Asset,
  TradeHistoryResponse,
  TradeHistoryOptions,
} from '../types';

/**
 * Base URL for API requests
 * Defaults to '/api' if environment variable is not set
 */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '') + '/api';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  public statusCode?: number;
  public response?: unknown;
  
  constructor(
    message: string,
    statusCode?: number,
    response?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

/**
 * Generic fetch wrapper with error handling
 * @param endpoint - API endpoint path
 * @param options - Fetch options
 * @returns Parsed response data
 * @throws {ApiError} When request fails or returns error response
 */
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // Response is not JSON, use default message
      }

      throw new ApiError(errorMessage, response.status);
    }

    const json: ApiResponse<T> = await response.json();

    if (!json.success) {
      throw new ApiError(json.error || 'Unknown API error');
    }

    return json.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new ApiError('Network error: Unable to connect to server');
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error occurred'
    );
  }
}

/**
 * Fetch health status from the API
 * @returns Health data including uptime and WebSocket connection status
 * @throws {ApiError} When request fails
 * @example
 * ```ts
 * const health = await getHealth();
 * console.log(`Server uptime: ${health.uptime}s`);
 * ```
 */
export async function getHealth(): Promise<HealthData> {
  return request<HealthData>('/health');
}

/**
 * Fetch current portfolio snapshot
 * @returns Complete portfolio with all assets and totals
 * @throws {ApiError} When request fails
 * @example
 * ```ts
 * const portfolio = await getPortfolio();
 * console.log(`Total value: $${portfolio.totalValue.toFixed(2)}`);
 * ```
 */
export async function getPortfolio(): Promise<Portfolio> {
  return request<Portfolio>('/portfolio');
}

/**
 * Fetch a specific asset by symbol
 * @param symbol - Trading pair symbol (e.g., "BTCUSDT")
 * @returns Asset details including balance and P&L
 * @throws {ApiError} When request fails or asset not found
 * @example
 * ```ts
 * const btc = await getAsset('BTCUSDT');
 * console.log(`BTC balance: ${btc.balance}`);
 * ```
 */
export async function getAsset(symbol: string): Promise<Asset> {
  if (!symbol) {
    throw new ApiError('Symbol is required');
  }
  return request<Asset>(`/asset/${encodeURIComponent(symbol)}`);
}

/**
 * Fetch trade history with optional filters
 * @param options - Query options for filtering and pagination
 * @returns Paginated list of trades
 * @throws {ApiError} When request fails
 * @example
 * ```ts
 * // Get recent BTC trades
 * const history = await getTradeHistory({
 *   symbol: 'BTCUSDT',
 *   sort: 'desc',
 *   limit: 50
 * });
 * ```
 */
export async function getTradeHistory(
  options?: TradeHistoryOptions
): Promise<TradeHistoryResponse> {
  const params = new URLSearchParams();

  if (options?.symbol) {
    params.set('symbol', options.symbol);
  }
  if (options?.sort) {
    params.set('sort', options.sort);
  }
  if (options?.limit !== undefined) {
    params.set('limit', String(options.limit));
  }
  if (options?.offset !== undefined) {
    params.set('offset', String(options.offset));
  }

  const queryString = params.toString();
  const endpoint = options?.symbol 
    ? `/history/${encodeURIComponent(options.symbol)}${queryString ? `?${queryString}` : ''}`
    : `/history${queryString ? `?${queryString}` : ''}`;

  return request<TradeHistoryResponse>(endpoint);
}
