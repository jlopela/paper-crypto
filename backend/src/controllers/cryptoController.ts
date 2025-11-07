import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import coinGeckoService from '../services/coinGeckoService';

export const getTopCryptos = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const cryptos = await coinGeckoService.getTopCryptos(limit);

    res.status(200).json({
      success: true,
      data: cryptos,
    });
  } catch (error) {
    console.error('Error fetching top cryptos:', error);
    res.status(500).json({ error: 'Failed to fetch cryptocurrency data' });
  }
};

export const getCryptoPrice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { symbol } = req.params;
    const crypto = await coinGeckoService.getCryptoPrice(symbol);

    if (!crypto) {
      res.status(404).json({ error: 'Cryptocurrency not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: crypto,
    });
  } catch (error) {
    console.error('Error fetching crypto price:', error);
    res.status(500).json({ error: 'Failed to fetch cryptocurrency price' });
  }
};

export const searchCryptos = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(400).json({ error: 'Search query is required' });
      return;
    }

    const cryptos = await coinGeckoService.searchCryptos(q);

    res.status(200).json({
      success: true,
      data: cryptos,
    });
  } catch (error) {
    console.error('Error searching cryptos:', error);
    res.status(500).json({ error: 'Failed to search cryptocurrencies' });
  }
};
