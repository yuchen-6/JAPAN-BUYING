const API_URL = 'https://open.er-api.com/v6/latest/JPY';

export async function fetchJPYtoTWDRate(): Promise<number> {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    return data.rates.TWD;
  } catch (error) {
    console.error('Failed to fetch exchange rate:', error);
    return 0.21; // Fallback rate
  }
}
