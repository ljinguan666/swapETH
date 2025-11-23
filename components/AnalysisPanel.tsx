import React from 'react';
import { AIAnalysisResult, SignalType } from '../types';
import { AlertTriangle, TrendingUp, TrendingDown, MinusCircle, BrainCircuit, Target, ShieldAlert } from 'lucide-react';

interface AnalysisPanelProps {
  analysis: AIAnalysisResult | null;
  isLoading: boolean;
  onAnalyze: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, isLoading, onAnalyze }) => {
  
  const getSignalColor = (signal: SignalType) => {
    switch (signal) {
      case SignalType.BUY: return 'text-emerald-400 border-emerald-500 bg-emerald-500/10';
      case SignalType.SELL: return 'text-rose-400 border-rose-500 bg-rose-500/10';
      default: return 'text-yellow-400 border-yellow-500 bg-yellow-500/10';
    }
  };

  const getSignalText = (signal: SignalType) => {
    switch (signal) {
      case SignalType.BUY: return '买入 (BUY)';
      case SignalType.SELL: return '卖出 (SELL)';
      case SignalType.HOLD: return '持有 (HOLD)';
      default: return '观望 (NEUTRAL)';
    }
  };

  const SignalIcon = ({ signal }: { signal: SignalType }) => {
    switch (signal) {
      case SignalType.BUY: return <TrendingUp className="w-8 h-8 mr-2" />;
      case SignalType.SELL: return <TrendingDown className="w-8 h-8 mr-2" />;
      default: return <MinusCircle className="w-8 h-8 mr-2" />;
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center text-white">
          <BrainCircuit className="w-6 h-6 mr-2 text-indigo-400" />
          Gemini 市场洞察
        </h2>
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            isLoading 
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
          }`}
        >
          {isLoading ? '分析中...' : '刷新分析'}
        </button>
      </div>

      {!analysis ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 opacity-60">
          <BrainCircuit size={64} className="mb-4 animate-pulse" />
          <p>AI 正在等待市场数据...</p>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* Main Signal Card */}
          <div className={`p-6 rounded-xl border-2 flex items-center justify-between ${getSignalColor(analysis.signal)}`}>
            <div className="flex items-center">
              <SignalIcon signal={analysis.signal} />
              <div>
                <p className="text-xs font-bold opacity-80 uppercase tracking-wider">交易信号</p>
                <h3 className="text-2xl font-extrabold">{getSignalText(analysis.signal)}</h3>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold opacity-80">AI 置信度</p>
              <p className="text-2xl font-bold">{analysis.confidence}%</p>
            </div>
          </div>

          {/* Key Levels Grid */}
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex items-center mb-2 text-slate-400">
                    <Target size={16} className="mr-2 text-emerald-400" />
                    <span className="text-xs uppercase font-bold">建议入场区间</span>
                </div>
                <p className="font-mono text-lg font-semibold text-emerald-300">{analysis.entryZone}</p>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex items-center mb-2 text-slate-400">
                    <ShieldAlert size={16} className="mr-2 text-rose-400" />
                    <span className="text-xs uppercase font-bold">止损/离场区间</span>
                </div>
                <p className="font-mono text-lg font-semibold text-rose-300">{analysis.exitZone}</p>
             </div>
          </div>

           {/* Support/Resistance */}
           <div className="flex justify-between text-sm px-2">
                <div className="text-slate-400">
                    <span className="block text-xs uppercase text-slate-500">支撑位 (Support)</span>
                    <span className="font-mono text-white">${analysis.supportLevel}</span>
                </div>
                <div className="text-slate-400 text-right">
                    <span className="block text-xs uppercase text-slate-500">阻力位 (Resistance)</span>
                    <span className="font-mono text-white">${analysis.resistanceLevel}</span>
                </div>
           </div>

          {/* Reasoning Text */}
          <div className="bg-slate-700/30 p-4 rounded-lg border border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">技术分析逻辑</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              {analysis.reasoning}
            </p>
          </div>
          
          <div className="text-xs text-slate-600 mt-4 text-center">
            <AlertTriangle className="inline w-3 h-3 mr-1" />
            非财务建议，市场有风险，投资需谨慎。
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;