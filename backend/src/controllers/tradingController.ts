import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { WalletModel } from '../models/Wallet';
import { HoldingModel } from '../models/Holding';
import { TransactionModel } from '../models/Transaction';
import coinGeckoService from '../services/coinGeckoService';

export const buyCrypto = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { symbol, quantity } = req.body;

    // Validation
    if (!symbol || !quantity || quantity <= 0) {
      res.status(400).json({ error: 'Invalid symbol or quantity' });
      return;
    }

    // Get current price
    const crypto = await coinGeckoService.getCryptoPrice(symbol);
    if (!crypto) {
      res.status(404).json({ error: 'Cryptocurrency not found' });
      return;
    }

    const totalCost = crypto.currentPrice * quantity;

    // Check wallet balance
    const currentBalance = await WalletModel.getBalance(userId);
    if (currentBalance < totalCost) {
      res.status(400).json({
        error: 'Insufficient balance',
        required: totalCost,
        available: currentBalance
      });
      return;
    }

    // Update wallet balance
    const newBalance = currentBalance - totalCost;
    await WalletModel.updateBalance(userId, newBalance);

    // Update or create holding
    const existingHolding = await HoldingModel.findByUserIdAndSymbol(userId, symbol);

    if (existingHolding) {
      // Calculate new average purchase price
      const totalQuantity = existingHolding.Quantity + quantity;
      const totalValue = (existingHolding.Quantity * existingHolding.AvgPurchasePrice) + totalCost;
      const newAvgPrice = totalValue / totalQuantity;

      await HoldingModel.update(userId, symbol, totalQuantity, newAvgPrice);
    } else {
      await HoldingModel.create(userId, symbol, quantity, crypto.currentPrice);
    }

    // Record transaction
    const transaction = await TransactionModel.create(
      userId,
      symbol,
      'buy',
      quantity,
      crypto.currentPrice
    );

    res.status(200).json({
      success: true,
      message: 'Purchase successful',
      transaction: {
        symbol: transaction.CryptoSymbol,
        quantity: transaction.Quantity,
        price: transaction.PriceAtTransaction,
        total: transaction.TotalAmount,
        date: transaction.TransactionDate,
      },
      newBalance,
    });
  } catch (error) {
    console.error('Error buying crypto:', error);
    res.status(500).json({ error: 'Failed to process purchase' });
  }
};

export const sellCrypto = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { symbol, quantity } = req.body;

    // Validation
    if (!symbol || !quantity || quantity <= 0) {
      res.status(400).json({ error: 'Invalid symbol or quantity' });
      return;
    }

    // Check if user has the holding
    const holding = await HoldingModel.findByUserIdAndSymbol(userId, symbol);
    if (!holding) {
      res.status(400).json({ error: 'You do not own this cryptocurrency' });
      return;
    }

    if (holding.Quantity < quantity) {
      res.status(400).json({
        error: 'Insufficient quantity',
        requested: quantity,
        available: holding.Quantity
      });
      return;
    }

    // Get current price
    const crypto = await coinGeckoService.getCryptoPrice(symbol);
    if (!crypto) {
      res.status(404).json({ error: 'Cryptocurrency not found' });
      return;
    }

    const totalRevenue = crypto.currentPrice * quantity;

    // Update wallet balance
    const currentBalance = await WalletModel.getBalance(userId);
    const newBalance = currentBalance + totalRevenue;
    await WalletModel.updateBalance(userId, newBalance);

    // Update or remove holding
    const newQuantity = holding.Quantity - quantity;

    if (newQuantity === 0) {
      await HoldingModel.delete(userId, symbol);
    } else {
      await HoldingModel.update(userId, symbol, newQuantity, holding.AvgPurchasePrice);
    }

    // Record transaction
    const transaction = await TransactionModel.create(
      userId,
      symbol,
      'sell',
      quantity,
      crypto.currentPrice
    );

    // Calculate profit/loss
    const costBasis = holding.AvgPurchasePrice * quantity;
    const profitLoss = totalRevenue - costBasis;
    const profitLossPercentage = ((profitLoss / costBasis) * 100).toFixed(2);

    res.status(200).json({
      success: true,
      message: 'Sale successful',
      transaction: {
        symbol: transaction.CryptoSymbol,
        quantity: transaction.Quantity,
        price: transaction.PriceAtTransaction,
        total: transaction.TotalAmount,
        date: transaction.TransactionDate,
      },
      profitLoss: {
        amount: profitLoss,
        percentage: profitLossPercentage,
      },
      newBalance,
    });
  } catch (error) {
    console.error('Error selling crypto:', error);
    res.status(500).json({ error: 'Failed to process sale' });
  }
};

export const getPortfolio = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    // Get wallet balance
    const balance = await WalletModel.getBalance(userId);

    // Get all holdings
    const holdings = await HoldingModel.findByUserId(userId);

    // Get current prices for all holdings
    const portfolioWithPrices = await Promise.all(
      holdings.map(async (holding) => {
        const crypto = await coinGeckoService.getCryptoPrice(holding.CryptoSymbol);
        const currentPrice = crypto?.currentPrice || 0;
        const currentValue = currentPrice * holding.Quantity;
        const costBasis = holding.AvgPurchasePrice * holding.Quantity;
        const profitLoss = currentValue - costBasis;
        const profitLossPercentage = costBasis > 0 ? ((profitLoss / costBasis) * 100) : 0;

        return {
          symbol: holding.CryptoSymbol,
          quantity: holding.Quantity,
          avgPurchasePrice: holding.AvgPurchasePrice,
          currentPrice,
          currentValue,
          profitLoss,
          profitLossPercentage: profitLossPercentage.toFixed(2),
          image: crypto?.image || '',
        };
      })
    );

    const totalPortfolioValue = portfolioWithPrices.reduce((sum, h) => sum + h.currentValue, 0);
    const totalInvested = portfolioWithPrices.reduce((sum, h) => sum + (h.avgPurchasePrice * h.quantity), 0);
    const totalProfitLoss = totalPortfolioValue - totalInvested;
    const totalProfitLossPercentage = totalInvested > 0 ? ((totalProfitLoss / totalInvested) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        cashBalance: balance,
        totalPortfolioValue,
        totalValue: balance + totalPortfolioValue,
        totalInvested,
        totalProfitLoss,
        totalProfitLossPercentage: totalProfitLossPercentage.toFixed(2),
        holdings: portfolioWithPrices,
      },
    });
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
};

export const getTransactionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const limit = parseInt(req.query.limit as string) || 50;

    const transactions = await TransactionModel.findByUserId(userId, limit);

    res.status(200).json({
      success: true,
      data: transactions.map(t => ({
        id: t.TransactionID,
        symbol: t.CryptoSymbol,
        type: t.TransactionType,
        quantity: t.Quantity,
        price: t.PriceAtTransaction,
        total: t.TotalAmount,
        date: t.TransactionDate,
      })),
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({ error: 'Failed to fetch transaction history' });
  }
};
