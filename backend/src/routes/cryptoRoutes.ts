import express from 'express';
import { getTopCryptos, getCryptoPrice, searchCryptos } from '../controllers/cryptoController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/crypto/list
router.get('/list', getTopCryptos);

// GET /api/crypto/search?q=bitcoin
router.get('/search', searchCryptos);

// GET /api/crypto/price/:symbol
router.get('/price/:symbol', getCryptoPrice);

export default router;
