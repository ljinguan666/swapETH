import { ChartDataPoint, Coin } from '../types';

const BINANCE_API_BASE = 'https://api.binance.com/api/v3';

// Helper: Calculate Simple Moving Average
const calculateSMA = (data: number[], period: number): number => {
  if (data.length < period) return 0;
  const slice = data.slice(data.length - period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return sum / period;
};

// Helper: Calculate RSI
// Standard RSI formula: 100 - (100 / (1 + RS))
// RS = Average Gain / Average Loss
const calculateRSI = (prices: number[], period: number = 14): number => {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  // Calculate first average gain/loss
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change >= 0) gains += change;
    else losses += Math.abs(change);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  
  let rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

// Fetch 24h Ticker Data for a single symbol
export const fetchTickerData = async (symbol: string): Promise<{ price: number; change: number }> => {
  try {
    const pair = `${symbol.toUpperCase()}USDT`;
    const response = await fetch(`${BINANCE_API_BASE}/ticker/24hr?symbol=${pair}`);
    
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    return {
      price: parseFloat(data.lastPrice),
      change: parseFloat(data.priceChangePercent)
    };
  } catch (error) {
    console.error(`Failed to fetch ticker for ${symbol}:`, error);
    // Return fallback 0 to avoid app crash, UI should handle this
    return { price: 0, change: 0 };
  }
};

// Fetch Kline (Candlestick) Data and process indicators
export const fetchChartData = async (symbol: string): Promise<ChartDataPoint[]> => {
  try {
    const pair = `${symbol.toUpperCase()}USDT`;
    // Fetch 100 candles to have enough history for MA25 and RSI calculation
    const response = await fetch(`${BINANCE_API_BASE}/klines?symbol=${pair}&interval=1h&limit=100`);
    
    if (!response.ok) throw new Error('Network response was not ok');

    const data: any[][] = await response.json();

    // Binance Kline format:
    // [0: Open Time, 1: Open, 2: High, 3: Low, 4: Close, 5: Volume, ...]

    const closePrices = data.map(candle => parseFloat(candle[4]));
    const times = data.map(candle => {
      const date = new Date(candle[0]);
      return `${date.getHours().toString().padStart(2, '0')}:00`;
    });

    const chartData: ChartDataPoint[] = data.map((_, index) => {
      // We need at least 'index' amount of history for calculations
      // If we don't have enough previous data for MA25, we return null or 0.
      
      const currentPrice = closePrices[index];
      
      // Calculate MA7
      const ma7 = calculateSMA(closePrices.slice(0, index + 1), 7);
      
      // Calculate MA25
      const ma25 = calculateSMA(closePrices.slice(0, index + 1), 25);

      // Calculate RSI
      // To get an accurate RSI curve, we calculate it for this specific point in time
      // using the preceding 14 candles. 
      // Note: Real trading software uses smoothed averages, here we use standard SMA based RSI for simplicity/speed.
      const rsiHistory = closePrices.slice(0, index + 1);
      const rsi = calculateRSI(rsiHistory, 14);

      return {
        time: times[index],
        price: currentPrice,
        ma7: parseFloat(ma7.toFixed(2)),
        ma25: parseFloat(ma25.toFixed(2)),
        rsi: parseFloat(rsi.toFixed(2))
      };
    });

    // Return the last 50 points to display cleanly on chart, 
    // but we fetched 100 to ensure the first visible point has valid MA/RSI data.
    return chartData.slice(-50);

  } catch (error) {
    console.error(`Failed to fetch chart data for ${symbol}:`, error);
    return [];
  }
};
