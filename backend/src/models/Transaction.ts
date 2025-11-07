import { sql, getPool } from '../config/database';

export interface Transaction {
  TransactionID: number;
  UserID: number;
  CryptoSymbol: string;
  TransactionType: 'buy' | 'sell';
  Quantity: number;
  PriceAtTransaction: number;
  TotalAmount: number;
  TransactionDate: Date;
}

export class TransactionModel {
  static async create(
    userId: number,
    cryptoSymbol: string,
    transactionType: 'buy' | 'sell',
    quantity: number,
    priceAtTransaction: number
  ): Promise<Transaction> {
    const pool = await getPool();
    const totalAmount = quantity * priceAtTransaction;

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .input('transactionType', sql.NVarChar, transactionType)
      .input('quantity', sql.Decimal(18, 8), quantity)
      .input('priceAtTransaction', sql.Decimal(18, 2), priceAtTransaction)
      .input('totalAmount', sql.Decimal(18, 2), totalAmount)
      .query(`
        INSERT INTO Transactions (UserID, CryptoSymbol, TransactionType, Quantity, PriceAtTransaction, TotalAmount)
        OUTPUT INSERTED.*
        VALUES (@userId, @cryptoSymbol, @transactionType, @quantity, @priceAtTransaction, @totalAmount)
      `);

    return result.recordset[0];
  }

  static async findByUserId(userId: number, limit: number = 50): Promise<Transaction[]> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('limit', sql.Int, limit)
      .query(`
        SELECT TOP (@limit) *
        FROM Transactions
        WHERE UserID = @userId
        ORDER BY TransactionDate DESC
      `);

    return result.recordset;
  }

  static async findByUserIdAndSymbol(userId: number, cryptoSymbol: string, limit: number = 50): Promise<Transaction[]> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .input('limit', sql.Int, limit)
      .query(`
        SELECT TOP (@limit) *
        FROM Transactions
        WHERE UserID = @userId AND CryptoSymbol = @cryptoSymbol
        ORDER BY TransactionDate DESC
      `);

    return result.recordset;
  }
}
