/**
 * Binance Portfolio Frontend - Formatting Utilities
 * @module utils/formatters
 */

/**
 * Format a number as currency (USDT)
 * @param value - The numeric value to format
 * @param currency - Currency symbol (default: '$')
 * @returns Formatted currency string
 */
export function formatCurrency(value: number, currency: string = '$'): string {
  if (value === null || value === undefined || isNaN(value)) {
    return `${currency}0.00`;
  }

  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absValue >= 1_000_000) {
    return `${sign}${currency}${(absValue / 1_000_000).toFixed(2)}M`;
  }

  if (absValue >= 1_000) {
    return `${sign}${currency}${absValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  if (absValue >= 1) {
    return `${sign}${currency}${absValue.toFixed(2)}`;
  }

  // For small values, show more decimals
  if (absValue >= 0.0001) {
    return `${sign}${currency}${absValue.toFixed(4)}`;
  }

  return `${sign}${currency}${absValue.toFixed(8)}`;
}

/**
 * Format a number as percentage
 * @param value - The numeric value (e.g., 0.15 for 15%)
 * @param alreadyPercent - If true, value is already in percent form (e.g., 15 for 15%)
 * @returns Formatted percentage string with sign
 */
export function formatPercent(value: number, alreadyPercent: boolean = true): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0.00%';
  }

  const percentValue = alreadyPercent ? value : value * 100;
  const sign = percentValue > 0 ? '+' : '';

  return `${sign}${percentValue.toFixed(2)}%`;
}

/**
 * Format a number with specified decimal places
 * @param value - The numeric value to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted number string
 */
export function formatNumber(value: number, decimals: number = 2): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  const absValue = Math.abs(value);

  // For large numbers, use locale string for thousands separators
  if (absValue >= 1000) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  // For very small numbers, show more precision
  if (absValue > 0 && absValue < 0.0001) {
    return value.toFixed(8);
  }

  return value.toFixed(decimals);
}

/**
 * Format a timestamp to relative time (e.g., "2 hours ago")
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Human-readable relative time string
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return 'just now';
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${days}d ago`;
}

/**
 * Format a date to a readable string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a datetime to a readable string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted datetime string
 */
export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
