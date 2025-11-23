export enum SignalType {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD',
  NEUTRAL = 'NEUTRAL'
}

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  change24h: number;
}

export interface ChartDataPoint {
  time: string;
  price: number;
  ma7: number;
  ma25: number;
  rsi: number;
}

export interface AIAnalysisResult {
  signal: SignalType;
  confidence: number;
  reasoning: string;
  supportLevel: number;
  resistanceLevel: number;
  entryZone: string;
  exitZone: string;
  volatility: 'LOW' | 'MEDIUM' | 'HIGH';
}