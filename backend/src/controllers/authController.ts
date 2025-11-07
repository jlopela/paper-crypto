import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { WalletModel } from '../models/Wallet';
import { generateToken } from '../middleware/auth';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    // Create user
    const user = await UserModel.create(email, password);

    // Create wallet with initial balance
    const initialBalance = parseFloat(process.env.INITIAL_VIRTUAL_BALANCE || '10000');
    await WalletModel.create(user.UserID, initialBalance);

    // Generate JWT token
    const token = generateToken(user.UserID, user.Email);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        userId: user.UserID,
        email: user.Email,
        initialBalance,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await UserModel.findByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Verify password
    const isPasswordValid = await UserModel.verifyPassword(password, user.PasswordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Get wallet balance
    const wallet = await WalletModel.findByUserId(user.UserID);

    // Generate JWT token
    const token = generateToken(user.UserID, user.Email);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        userId: user.UserID,
        email: user.Email,
        balance: wallet?.VirtualBalance || 0,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
};
