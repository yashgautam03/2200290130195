import axios from 'axios';

// Cache of numbers for each type
interface NumberCache {
  windowPrevState: number[];
  windowCurrState: number[];
  windowSize: number;
}

const cache: Record<string, NumberCache> = {
  'p': { windowPrevState: [], windowCurrState: [], windowSize: 10 }, // Prime
  'f': { windowPrevState: [], windowCurrState: [], windowSize: 10 }, // Fibonacci
  'e': { windowPrevState: [], windowCurrState: [], windowSize: 10 }, // Even
  'r': { windowPrevState: [], windowCurrState: [], windowSize: 10 }, // Random
};

// Base URL for the test server
const BASE_URL = 'http://20.244.56.144/evaluation-service';

// Map of number types to their endpoints
const ENDPOINTS: Record<string, string> = {
  'p': '/primes',
  'f': '/fibo',
  'e': '/even',
  'r': '/rand',
};

/**
 * Fetch numbers from test server based on type
 */
export const fetchNumbers = async (type: string): Promise<number[]> => {
  try {
    // Validate the number type
    if (!['p', 'f', 'e', 'r'].includes(type)) {
      throw new Error('Invalid number type');
    }

    // Get the appropriate endpoint
    const endpoint = ENDPOINTS[type];
    
    // Use timeout to avoid long requests
    const response = await axios.get(`${BASE_URL}${endpoint}`, {
      timeout: 500 // 500ms timeout as per requirements
    });

    // Extract numbers from response
    const numbers = response.data.numbers || [];
    return numbers;
  } catch (error) {
    console.error(`Error fetching ${type} numbers:`, error);
    return []; // Return empty array on error
  }
};

/**
 * Update the cache for a specific number type
 */
export const updateCache = (type: string, newNumbers: number[]): void => {
  if (!cache[type]) return;
  
  // Store the current state as previous
  cache[type].windowPrevState = [...cache[type].windowCurrState];
  
  // Filter out duplicates from the new numbers
  const uniqueNewNumbers = newNumbers.filter(num => !cache[type].windowCurrState.includes(num));
  
  // Update the current state
  let updatedState = [...cache[type].windowCurrState, ...uniqueNewNumbers];
  
  // If we exceed window size, remove oldest numbers
  if (updatedState.length > cache[type].windowSize) {
    updatedState = updatedState.slice(updatedState.length - cache[type].windowSize);
  }
  
  cache[type].windowCurrState = updatedState;
};

/**
 * Get the average of the numbers in the window
 */
export const getAverage = (type: string): number => {
  if (!cache[type] || cache[type].windowCurrState.length === 0) return 0;
  
  const sum = cache[type].windowCurrState.reduce((acc, num) => acc + num, 0);
  return parseFloat((sum / cache[type].windowCurrState.length).toFixed(2));
};

/**
 * Get the response for a number type
 */
export const getResponse = async (type: string): Promise<any> => {
  // Fetch new numbers from the test server
  const newNumbers = await fetchNumbers(type);
  
  // Update the cache with the new numbers
  updateCache(type, newNumbers);
  
  // Calculate the average
  const avg = getAverage(type);
  
  // Return the response in the required format
  return {
    windowPrevState: cache[type].windowPrevState,
    windowCurrState: cache[type].windowCurrState,
    numbers: newNumbers,
    avg
  };
}; 