import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Update this with your backend URL
// For development, use your computer's local IP address
const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
          // Token expired or invalid, clear storage
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('user');
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string) {
    const response = await this.api.post('/auth/register', { email, password });
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  // Crypto endpoints
  async getTopCryptos(limit: number = 100) {
    const response = await this.api.get(`/crypto/list?limit=${limit}`);
    return response.data;
  }

  async searchCryptos(query: string) {
    const response = await this.api.get(`/crypto/search?q=${query}`);
    return response.data;
  }

  async getCryptoPrice(symbol: string) {
    const response = await this.api.get(`/crypto/price/${symbol}`);
    return response.data;
  }

  // Trading endpoints
  async buyCrypto(symbol: string, quantity: number) {
    const response = await this.api.post('/trading/buy', { symbol, quantity });
    return response.data;
  }

  async sellCrypto(symbol: string, quantity: number) {
    const response = await this.api.post('/trading/sell', { symbol, quantity });
    return response.data;
  }

  async getPortfolio() {
    const response = await this.api.get('/trading/portfolio');
    return response.data;
  }

  async getTransactionHistory(limit: number = 50) {
    const response = await this.api.get(`/trading/history?limit=${limit}`);
    return response.data;
  }
}

export default new ApiService();
