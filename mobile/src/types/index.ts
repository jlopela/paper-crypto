export interface User {
  userId: number;
  email: string;
  balance?: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface Crypto {
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  marketCap: number;
  volume: number;
  image: string;
}

export interface Holding {
  symbol: string;
  quantity: number;
  avgPurchasePrice: number;
  currentPrice: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercentage: string;
  image: string;
}

export interface Portfolio {
  cashBalance: number;
  totalPortfolioValue: number;
  totalValue: number;
  totalInvested: number;
  totalProfitLoss: number;
  totalProfitLossPercentage: string;
  holdings: Holding[];
}

export interface Transaction {
  id: number;
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  total: number;
  date: string;
}

export interface TradeRequest {
  symbol: string;
  quantity: number;
}

export interface TradeResponse {
  success: boolean;
  message: string;
  transaction: {
    symbol: string;
    quantity: number;
    price: number;
    total: number;
    date: string;
  };
  profitLoss?: {
    amount: number;
    percentage: string;
  };
  newBalance: number;
}
