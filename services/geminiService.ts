import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, SignalType, ChartDataPoint, Coin } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMarketData = async (
  coin: Coin,
  chartData: ChartDataPoint[]
): Promise<AIAnalysisResult> => {
  
  // Extract latest data for the prompt
  const latest = chartData[chartData.length - 1];
  const previous = chartData[chartData.length - 2];
  
  const trend = latest.price > previous.price ? "UP" : "DOWN";
  const rsi = latest.rsi;

  // JSON Schema for structured output
  const schema = {
    type: Type.OBJECT,
    properties: {
      signal: { type: Type.STRING, enum: [SignalType.BUY, SignalType.SELL, SignalType.HOLD] },
      confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 100" },
      reasoning: { type: Type.STRING, description: "A concise explanation of the signal based on technicals in Chinese." },
      supportLevel: { type: Type.NUMBER, description: "Estimated support price level" },
      resistanceLevel: { type: Type.NUMBER, description: "Estimated resistance price level" },
      entryZone: { type: Type.STRING, description: "Recommended price range to enter in Chinese" },
      exitZone: { type: Type.STRING, description: "Recommended price range to exit in Chinese" },
      volatility: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'], description: "Current market volatility assessment" }
    },
    required: ["signal", "confidence", "reasoning", "supportLevel", "resistanceLevel", "entryZone", "exitZone", "volatility"]
  };

  const prompt = `
    分析 ${coin.name} (${coin.symbol}) 的市场数据。
    
    当前价格: $${coin.currentPrice}
    趋势: ${trend}
    最新 RSI: ${rsi}
    MA7均线: $${latest.ma7}
    MA25均线: $${latest.ma25}

    扮演一位资深的加密货币技术分析师。
    1. 如果 RSI < 35 且价格接近 MA25 支撑，倾向于买入 (BUY)。
    2. 如果 RSI > 70，倾向于卖出 (SELL)。
    3. 分析波动性，如果波动大，建议较宽的止损。
    
    请提供专业的交易策略。
    **重要**: 'reasoning', 'entryZone', 和 'exitZone' 字段必须使用简体中文回答。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.2, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const result = JSON.parse(text) as AIAnalysisResult;
    return result;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback in case of API failure
    return {
      signal: SignalType.NEUTRAL,
      confidence: 0,
      reasoning: "分析服务暂时不可用，请稍后重试或检查网络连接。",
      supportLevel: coin.currentPrice * 0.95,
      resistanceLevel: coin.currentPrice * 1.05,
      entryZone: "暂无",
      exitZone: "暂无",
      volatility: 'MEDIUM'
    };
  }
};