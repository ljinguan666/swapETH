import { Coin } from './types';

export const SUPPORTED_COINS: Coin[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', currentPrice: 0, change24h: 0 },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', currentPrice: 0, change24h: 0 },
  { id: 'solana', symbol: 'SOL', name: 'Solana', currentPrice: 0, change24h: 0 },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB', currentPrice: 0, change24h: 0 },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', currentPrice: 0, change24h: 0 },
  { id: 'ripple', symbol: 'XRP', name: 'Ripple', currentPrice: 0, change24h: 0 },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', currentPrice: 0, change24h: 0 },
];
