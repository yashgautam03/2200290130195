import axios from 'axios';

// Base URL for stock exchange API
const BASE_URL = 'http://20.244.56.144/evaluation-service';

// Get all stocks
export const getStocks = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/stocks`);
    return response.data.stocks || {};
  } catch (error) {
    console.error('Error fetching stocks:', error);
    throw error;
  }
};

// Get specific stock data
export const getStockData = async (ticker: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/stocks/${ticker}`);
    return response.data.stock || {};
  } catch (error) {
    console.error(`Error fetching stock data for ${ticker}:`, error);
    throw error;
  }
};

// Get stock price history
export const getStockHistory = async (ticker: string, minutes: number) => {
  try {
    const response = await axios.get(`${BASE_URL}/stocks/${ticker}?minutes=${minutes}`);
    return response.data || [];
  } catch (error) {
    console.error(`Error fetching stock history for ${ticker}:`, error);
    throw error;
  }
};

// Calculate average price from stock history data
export const calculateAverage = (stockData: any[]) => {
  if (!stockData || stockData.length === 0) return 0;
  
  const sum = stockData.reduce((acc, data) => acc + parseFloat(data.price), 0);
  return parseFloat((sum / stockData.length).toFixed(2));
};

// Calculate correlation between two sets of stock prices
export const calculateCorrelation = (stockA: any[], stockB: any[]) => {
  if (!stockA || !stockB || stockA.length === 0 || stockB.length === 0) return 0;
  
  // Only use the min length of both arrays
  const minLength = Math.min(stockA.length, stockB.length);
  
  // Extract prices
  const pricesA = stockA.slice(0, minLength).map(item => parseFloat(item.price));
  const pricesB = stockB.slice(0, minLength).map(item => parseFloat(item.price));
  
  // Calculate mean
  const meanA = pricesA.reduce((a, b) => a + b, 0) / pricesA.length;
  const meanB = pricesB.reduce((a, b) => a + b, 0) / pricesB.length;
  
  // Calculate covariance and standard deviations
  let covariance = 0;
  let stdDevA = 0;
  let stdDevB = 0;
  
  for (let i = 0; i < minLength; i++) {
    const diffA = pricesA[i] - meanA;
    const diffB = pricesB[i] - meanB;
    
    covariance += diffA * diffB;
    stdDevA += diffA * diffA;
    stdDevB += diffB * diffB;
  }
  
  covariance /= minLength - 1;
  stdDevA = Math.sqrt(stdDevA / (minLength - 1));
  stdDevB = Math.sqrt(stdDevB / (minLength - 1));
  
  // Calculate Pearson correlation coefficient
  return covariance / (stdDevA * stdDevB);
};

// Calculate standard deviation
export const calculateStandardDeviation = (stockData: any[]) => {
  if (!stockData || stockData.length <= 1) return 0;
  
  const prices = stockData.map(item => parseFloat(item.price));
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  
  const squaredDiffs = prices.map(price => Math.pow(price - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / (prices.length - 1);
  
  return parseFloat(Math.sqrt(variance).toFixed(2));
}; 