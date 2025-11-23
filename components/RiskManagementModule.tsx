import React, { useState, useEffect } from 'react';
import { Shield, Target, Info, Calculator, CheckCircle2, AlertOctagon } from 'lucide-react';
import { AIAnalysisResult, Coin, SignalType } from '../types';

interface RiskManagementModuleProps {
  coin: Coin;
  analysis: AIAnalysisResult | null;
}

const RiskManagementModule: React.FC<RiskManagementModuleProps> = ({ coin, analysis }) => {
  const [activeTab, setActiveTab] = useState<'calculator' | 'guide'>('calculator');
  
  // Calculator State
  const [entryPrice, setEntryPrice] = useState<number>(coin.currentPrice);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);
  
  useEffect(() => {
    setEntryPrice(coin.currentPrice);
    // Default safe values: 2% SL, 4% TP (1:2 Ratio)
    setStopLoss(Number((coin.currentPrice * 0.98).toFixed(2)));
    setTakeProfit(Number((coin.currentPrice * 1.04).toFixed(2)));
  }, [coin]);

  // Apply AI levels if available
  const applyAILevels = () => {
    if (analysis) {
        // If Buying, SL below support, TP near resistance
        if (analysis.signal === SignalType.BUY || analysis.signal === SignalType.NEUTRAL) {
             setStopLoss(analysis.supportLevel);
             setTakeProfit(analysis.resistanceLevel);
        } 
        // If Selling, SL above resistance, TP near support
        else if (analysis.signal === SignalType.SELL) {
             setStopLoss(analysis.resistanceLevel);
             setTakeProfit(analysis.supportLevel);
        }
    }
  };

  const calculateRatio = () => {
    const risk = Math.abs(entryPrice - stopLoss);
    const reward = Math.abs(takeProfit - entryPrice);
    if (risk === 0) return "0";
    return (reward / risk).toFixed(2);
  };

  const ratio = parseFloat(calculateRatio());
  const isGoodRatio = ratio >= 2.0;

  const getVolatilityText = (vol: string) => {
    if (vol === 'HIGH') return '高';
    if (vol === 'MEDIUM') return '中';
    return '低';
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden flex flex-col h-full">
      {/* Header Tabs */}
      <div className="flex border-b border-slate-700">
        <button
          onClick={() => setActiveTab('calculator')}
          className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center transition-colors ${
            activeTab === 'calculator' 
              ? 'bg-slate-700 text-blue-400 border-b-2 border-blue-400' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calculator className="w-4 h-4 mr-2" />
          风险计算器
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center transition-colors ${
            activeTab === 'guide' 
              ? 'bg-slate-700 text-emerald-400 border-b-2 border-emerald-400' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Info className="w-4 h-4 mr-2" />
          新手指南
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {activeTab === 'calculator' ? (
          <div className="space-y-6">
             <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-bold text-lg">仓位规划</h3>
                {analysis && (
                    <button 
                        onClick={applyAILevels}
                        className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded transition-colors flex items-center"
                    >
                        <Target className="w-3 h-3 mr-1" />
                        应用 AI 建议
                    </button>
                )}
             </div>

             {/* Inputs */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-medium">入场价格 ($)</label>
                    <input 
                        type="number" 
                        value={entryPrice}
                        onChange={(e) => setEntryPrice(parseFloat(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white focus:border-blue-500 focus:outline-none"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-rose-400 font-medium flex items-center">
                        <Shield className="w-3 h-3 mr-1" /> 止损价格 (Stop)
                    </label>
                    <input 
                        type="number" 
                        value={stopLoss}
                        onChange={(e) => setStopLoss(parseFloat(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white focus:border-rose-500 focus:outline-none"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-emerald-400 font-medium flex items-center">
                        <Target className="w-3 h-3 mr-1" /> 止盈价格 (Profit)
                    </label>
                    <input 
                        type="number" 
                        value={takeProfit}
                        onChange={(e) => setTakeProfit(parseFloat(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white focus:border-emerald-500 focus:outline-none"
                    />
                </div>
             </div>

             {/* Analysis Card */}
             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-400 text-sm">盈亏比 (Risk/Reward)</span>
                    <span className={`text-xl font-mono font-bold ${isGoodRatio ? 'text-emerald-400' : 'text-orange-400'}`}>
                        1 : {ratio}
                    </span>
                </div>
                
                {/* Visual Bar */}
                <div className="w-full h-4 bg-slate-700 rounded-full overflow-hidden flex mb-2 relative">
                    {/* Simplified visual representation */}
                    <div className="h-full bg-rose-500 opacity-80" style={{ width: '33%' }}></div>
                    <div className="h-full bg-emerald-500 opacity-80" style={{ width: '67%' }}></div>
                    <div className="absolute top-0 bottom-0 w-0.5 bg-white left-1/3 shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                    <span>亏损区</span>
                    <span>盈利区</span>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-700/50 text-sm">
                    {isGoodRatio ? (
                        <p className="text-emerald-300 flex items-center">
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            优质交易机会。潜在收益远高于风险。
                        </p>
                    ) : (
                        <p className="text-orange-300 flex items-center">
                            <AlertOctagon className="w-4 h-4 mr-2" />
                            高风险交易。潜在收益相对于风险过低。
                        </p>
                    )}
                </div>
             </div>

             {analysis?.volatility && (
                 <div className="text-xs text-slate-400 bg-blue-900/20 p-3 rounded border border-blue-900/50">
                    <span className="font-bold text-blue-300">当前市场波动性: {getVolatilityText(analysis.volatility)}</span>
                    <br/>
                    {analysis.volatility === 'HIGH' 
                        ? "市场波动剧烈。建议放宽止损位，防止被市场噪音“震荡出局”。" 
                        : "市场波动平稳。可以使用较窄的止损位，以最大化资金利用率。"}
                 </div>
             )}

          </div>
        ) : (
          <div className="space-y-6">
            {/* Guide Content */}
            <div className="space-y-4">
                <div className="bg-slate-700/30 p-4 rounded-lg border border-rose-500/30">
                    <h4 className="text-rose-400 font-bold flex items-center mb-2">
                        <Shield className="w-5 h-5 mr-2" />
                        止损 (Stop-Loss)
                    </h4>
                    <p className="text-sm text-slate-300 mb-2">
                        当资产价格下跌到特定位置时自动卖出，作为你的安全网。
                    </p>
                    <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                        <li>限制市场走势与你预期相反时的亏损。</li>
                        <li>消除“割肉”时的情绪干扰。</li>
                        <li><strong>建议:</strong> 做多时，设置在支撑位下方。</li>
                    </ul>
                </div>

                <div className="bg-slate-700/30 p-4 rounded-lg border border-emerald-500/30">
                    <h4 className="text-emerald-400 font-bold flex items-center mb-2">
                        <Target className="w-5 h-5 mr-2" />
                        止盈 (Take-Profit)
                    </h4>
                    <p className="text-sm text-slate-300 mb-2">
                        当达到目标利润时自动平仓离场。
                    </p>
                    <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                        <li>自动锁定你的收益。</li>
                        <li>防止因贪婪导致盈利变亏损。</li>
                        <li><strong>建议:</strong> 设置在阻力位下方。</li>
                    </ul>
                </div>

                <div className="bg-slate-800 p-4 rounded-lg border border-slate-600">
                    <h4 className="text-white font-bold mb-2 text-sm">盈亏比黄金法则</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        专业交易员通常寻求至少 <strong>1:2</strong> 的盈亏比。
                        这意味着你每承担 1 美元的风险，目标是赚取 2 美元。这样即使你只有 40% 的胜率，长期依然可以盈利。
                    </p>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskManagementModule;