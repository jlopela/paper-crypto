import express from 'express';
import { buyCrypto, sellCrypto, getPortfolio, getTransactionHistory } from '../controllers/tradingController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/trading/buy
router.post('/buy', buyCrypto);

// POST /api/trading/sell
router.post('/sell', sellCrypto);

// GET /api/trading/portfolio
router.get('/portfolio', getPortfolio);

// GET /api/trading/history
router.get('/history', getTransactionHistory);

export default router;
