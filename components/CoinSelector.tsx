import React from 'react';
import { Coin } from '../types';
import { TrendingUp, TrendingDown, Bitcoin } from 'lucide-react';

interface CoinSelectorProps {
  coins: Coin[];
  selectedCoinId: string;
  onSelect: (coin: Coin) => void;
}

const CoinSelector: React.FC<CoinSelectorProps> = ({ coins, selectedCoinId, onSelect }) => {
  return (
    <div className="w-full lg:w-72 bg-slate-800 border-r border-slate-700 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-700 flex items-center space-x-2">
        <Bitcoin className="text-yellow-500 w-6 h-6" />
        <h2 className="text-lg font-bold text-white">市场交易对</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        {coins.map((coin) => (
          <button
            key={coin.id}
            onClick={() => onSelect(coin)}
            className={`w-full p-4 flex justify-between items-center hover:bg-slate-700 transition-colors border-b border-slate-700/50 ${
              selectedCoinId === coin.id ? 'bg-slate-700 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'
            }`}
          >
            <div className="text-left">
              <div className="font-semibold text-white">{coin.symbol}</div>
              <div className="text-xs text-slate-400">{coin.name}</div>
            </div>
            <div className="text-right">
              <div className="text-white font-mono">${coin.currentPrice.toLocaleString()}</div>
              <div className={`text-xs flex items-center justify-end ${coin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {coin.change24h >= 0 ? <TrendingUp size={12} className="mr-1"/> : <TrendingDown size={12} className="mr-1"/>}
                {coin.change24h > 0 ? '+' : ''}{coin.change24h}%
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CoinSelector;