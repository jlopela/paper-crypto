interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  image: string;
}

interface CryptoPrice {
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  marketCap: number;
  volume: number;
  image: string;
}

class CoinGeckoService {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheExpiry = 60000; // 1 minute cache

  private async fetchWithCache(url: string): Promise<any> {
    const cached = this.cache.get(url);
    const now = Date.now();

    if (cached && now - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`);
    }

    const data = await response.json();
    this.cache.set(url, { data, timestamp: now });

    return data;
  }

  async getTopCryptos(limit: number = 100): Promise<CryptoPrice[]> {
    const url = `${this.baseUrl}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false`;

    try {
      const data: CryptoCurrency[] = await this.fetchWithCache(url);

      return data.map((coin) => ({
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        currentPrice: coin.current_price,
        priceChange24h: coin.price_change_percentage_24h || 0,
        marketCap: coin.market_cap,
        volume: coin.total_volume,
        image: coin.image,
      }));
    } catch (error) {
      console.error('Error fetching top cryptos:', error);
      throw new Error('Failed to fetch cryptocurrency data');
    }
  }

  async getCryptoPrice(symbol: string): Promise<CryptoPrice | null> {
    try {
      // First get the list to find the coin ID
      const cryptos = await this.getTopCryptos(250);
      const crypto = cryptos.find((c) => c.symbol === symbol.toUpperCase());

      if (!crypto) {
        return null;
      }

      return crypto;
    } catch (error) {
      console.error(`Error fetching price for ${symbol}:`, error);
      throw new Error('Failed to fetch cryptocurrency price');
    }
  }

  async searchCryptos(query: string): Promise<CryptoPrice[]> {
    try {
      const cryptos = await this.getTopCryptos(250);
      const lowerQuery = query.toLowerCase();

      return cryptos.filter(
        (crypto) =>
          crypto.symbol.toLowerCase().includes(lowerQuery) ||
          crypto.name.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Error searching cryptos:', error);
      throw new Error('Failed to search cryptocurrencies');
    }
  }

  clearCache(): void {
    this.cache.clear();
  }
}

export default new CoinGeckoService();
