import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { ChartDataPoint, SignalType } from '../types';

interface TechnicalChartProps {
  data: ChartDataPoint[];
  symbol: string;
  signal?: SignalType;
}

const TechnicalChart: React.FC<TechnicalChartProps> = ({ data, symbol, signal }) => {
  // Custom tooltip to show detailed candle info
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded shadow-xl text-xs">
          <p className="text-slate-400 mb-1">{label}</p>
          <p className="text-emerald-400 font-bold">价格: ${payload[0].value}</p>
          <p className="text-blue-400">MA7均线: ${payload[1]?.value}</p>
          <p className="text-purple-400">MA25均线: ${payload[2]?.value}</p>
          <p className="text-yellow-400 mt-1">RSI指标: {payload[0].payload.rsi}</p>
        </div>
      );
    }
    return null;
  };

  const getGradientColor = () => {
     if (signal === SignalType.BUY) return "#10b981"; // Emerald
     if (signal === SignalType.SELL) return "#f43f5e"; // Rose
     return "#3b82f6"; // Blue
  };

  const color = getGradientColor();

  return (
    <div className="h-[400px] w-full bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg relative">
        <h3 className="text-slate-400 text-sm font-semibold absolute top-4 left-4 z-10 bg-slate-800/80 px-2 py-1 rounded">
          {symbol}/USD - 1小时K线走势
        </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#64748b" 
            tick={{fontSize: 12}} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            stroke="#64748b" 
            tick={{fontSize: 12}} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${val}`}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '10px' }}/>
          
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            name="价格"
          />
          <Area 
            type="monotone" 
            dataKey="ma7" 
            stroke="#60a5fa" 
            strokeWidth={1}
            strokeDasharray="5 5"
            fill="none" 
            name="7日均线"
          />
          <Area 
            type="monotone" 
            dataKey="ma25" 
            stroke="#c084fc" 
            strokeWidth={1}
            strokeDasharray="5 5"
            fill="none" 
            name="25日均线"
          />

          {/* RSI Reference Lines contextually */}
          <ReferenceLine y={70} yAxisId={0} stroke="red" strokeDasharray="3 3" ifOverflow="extendDomain" label="超买" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TechnicalChart;