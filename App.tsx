import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Coin, ChartDataPoint, AIAnalysisResult } from './types';
import { SUPPORTED_COINS } from './constants';
import { analyzeMarketData } from './services/geminiService';
import { fetchChartData, fetchTickerData } from './services/marketService';
import CoinSelector from './components/CoinSelector';
import TechnicalChart from './components/TechnicalChart';
import AnalysisPanel from './components/AnalysisPanel';
import RiskManagementModule from './components/RiskManagementModule';
import { Radar, Activity, RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  const [coins, setCoins] = useState<Coin[]>(SUPPORTED_COINS);
  const [selectedCoinId, setSelectedCoinId] = useState<string>(SUPPORTED_COINS[0].id);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Helper to get current coin object
  const selectedCoin = coins.find(c => c.id === selectedCoinId) || coins[0];

  // 1. Initial Load & Polling: Fetch Prices for all coins (Every 2 seconds)
  useEffect(() => {
    const updateMarketPrices = async () => {
      // Fetch concurrently
      const updatedCoins = await Promise.all(
        coins.map(async (coin) => {
          const ticker = await fetchTickerData(coin.symbol);
          // If fetch fails (price is 0), keep old data
          if (ticker.price === 0) return coin; 
          return { ...coin, currentPrice: ticker.price, change24h: ticker.change };
        })
      );
      setCoins(prevCoins => {
        // Only update if values actually changed to prevent unnecessary renders if using memo
        // But for 2s updates, direct replacement is fine.
        return updatedCoins;
      });
    };

    updateMarketPrices();
    
    // Refresh prices every 2 seconds
    const interval = setInterval(updateMarketPrices, 2000);
    return () => clearInterval(interval);
  }, []); // Empty dependency array: runs once on mount, then interval handles it.

  // 2. Fetch Chart Data & Trigger Analysis when Selected Coin Changes
  useEffect(() => {
    let isMounted = true;

    const initCoinData = async () => {
      setIsLoadingData(true);
      setAiResult(null); // Clear previous AI result
      
      const data = await fetchChartData(selectedCoin.symbol);
      
      if (isMounted) {
        setChartData(data);
        setIsLoadingData(false);
        // Only trigger AI analysis on the initial load of a new coin
        if (data.length > 0) {
          handleAnalysis(selectedCoin, data);
        }
      }
    };

    initCoinData();

    // Setup a separate interval to keep the CHART live (every 2s) without re-triggering AI
    const chartInterval = setInterval(async () => {
      const data = await fetchChartData(selectedCoin.symbol);
      if (isMounted) {
        setChartData(data);
      }
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(chartInterval);
    };
  }, [selectedCoinId]); // Re-run when user selects a new coin

  const handleAnalysis = useCallback(async (coin: Coin, data: ChartDataPoint[]) => {
    if (data.length === 0) return;
    
    // Ensure we use the latest price from the chart for consistency in analysis
    const latestPrice = data[data.length - 1].price;
    const coinForAnalysis = { ...coin, currentPrice: latestPrice };

    setIsAnalyzing(true);
    try {
      const result = await analyzeMarketData(coinForAnalysis, data);
      setAiResult(result);
    } catch (error) {
      console.error("Analysis error", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  // Wrapper for the manual refresh button
  const onManualRefreshAnalysis = () => {
    handleAnalysis(selectedCoin, chartData);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-900 text-slate-200">
      
      {/* Sidebar: Coin Selection */}
      <aside className="hidden md:flex md:flex-col border-r border-slate-700 z-20 shadow-2xl">
         <CoinSelector 
            coins={coins} 
            selectedCoinId={selectedCoinId} 
            onSelect={(c) => setSelectedCoinId(c.id)} 
         />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-700 bg-slate-900/90 backdrop-blur flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center">
            <div className="md:hidden mr-4 text-slate-400">
              <Activity />
            </div>
            
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center">
              <Radar className="mr-2 text-blue-500"/>
              币圈智能向导 (CryptoGuide AI)
            </h1>
          </div>
          <div className="flex items-center space-x-4 text-sm">
             <div className="hidden sm:flex items-center text-slate-400">
                <div className={`w-2 h-2 rounded-full mr-2 bg-emerald-500 animate-pulse`}></div>
                实时数据更新 (2s)
             </div>
             <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border border-white/20"></div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            
            {/* Left Column: Chart & Risk Module */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Stats Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <p className="text-slate-400 text-xs uppercase font-bold">当前价格 (Price)</p>
                  <p className="text-xl text-white font-mono font-semibold">
                    {selectedCoin.currentPrice > 0 ? `$${selectedCoin.currentPrice.toLocaleString()}` : '---'}
                  </p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <p className="text-slate-400 text-xs uppercase font-bold">24小时涨跌</p>
                  <p className={`text-xl font-mono font-semibold ${selectedCoin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {selectedCoin.change24h}%
                  </p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 hidden sm:block">
                  <p className="text-slate-400 text-xs uppercase font-bold">RSI 指标 (14)</p>
                  <p className="text-xl text-yellow-400 font-mono font-semibold">
                    {chartData.length > 0 ? chartData[chartData.length-1].rsi : '--'}
                  </p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 hidden sm:block">
                  <p className="text-slate-400 text-xs uppercase font-bold">市场趋势 (Trend)</p>
                  <p className="text-xl text-blue-400 font-mono font-semibold">
                    {chartData.length > 5 
                      ? (chartData[chartData.length-1].price > chartData[chartData.length-6].price ? '看涨 (Bullish)' : '看跌 (Bearish)') 
                      : '--'}
                  </p>
                </div>
              </div>

              {/* Main Chart */}
              <div className="relative">
                {isLoadingData && (
                    <div className="absolute inset-0 bg-slate-900/80 z-20 flex items-center justify-center backdrop-blur-sm rounded-xl">
                        <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
                    </div>
                )}
                <TechnicalChart 
                    data={chartData} 
                    symbol={selectedCoin.symbol} 
                    signal={aiResult?.signal}
                />
              </div>

              {/* Risk Management Module */}
              <div className="flex-1 min-h-[300px]">
                <RiskManagementModule coin={selectedCoin} analysis={aiResult} />
              </div>

              {/* Mobile Coin Selector (If screen is small) */}
              <div className="md:hidden">
                 <h3 className="text-white font-bold mb-2">选择资产</h3>
                 <div className="flex space-x-2 overflow-x-auto pb-2">
                    {coins.map(c => (
                        <button 
                            key={c.id}
                            onClick={() => setSelectedCoinId(c.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${selectedCoin.id === c.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                        >
                            {c.symbol}
                        </button>
                    ))}
                 </div>
              </div>
            </div>

            {/* Right Column: AI Analysis Panel */}
            <div className="lg:col-span-1 h-full min-h-[500px]">
              <AnalysisPanel 
                analysis={aiResult} 
                isLoading={isAnalyzing} 
                onAnalyze={onManualRefreshAnalysis} 
              />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;