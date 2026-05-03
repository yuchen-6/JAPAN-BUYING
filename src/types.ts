export interface Product {
  id: string;
  name: string;
  shopJapan?: string;
  priceJPY?: number;
  priceTWD_Reference?: number; // Price in Taiwan for comparison
  category?: string;
  notes?: string;
  image?: string; // Base64 string
  bought: boolean;
  createdAt: number;
}

export interface ExchangeRate {
  rate: number; // 1 JPY = X TWD
  lastUpdated: number;
}

export type View = 'list' | 'rate' | 'settings';
