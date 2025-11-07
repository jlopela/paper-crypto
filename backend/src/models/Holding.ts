import { sql, getPool } from '../config/database';

export interface Holding {
  HoldingID: number;
  UserID: number;
  CryptoSymbol: string;
  Quantity: number;
  AvgPurchasePrice: number;
  CreatedAt: Date;
  UpdatedAt: Date;
}

export class HoldingModel {
  static async findByUserId(userId: number): Promise<Holding[]> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .query('SELECT * FROM Holdings WHERE UserID = @userId ORDER BY CreatedAt DESC');

    return result.recordset;
  }

  static async findByUserIdAndSymbol(userId: number, cryptoSymbol: string): Promise<Holding | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .query('SELECT * FROM Holdings WHERE UserID = @userId AND CryptoSymbol = @cryptoSymbol');

    return result.recordset[0] || null;
  }

  static async create(userId: number, cryptoSymbol: string, quantity: number, avgPurchasePrice: number): Promise<Holding> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .input('quantity', sql.Decimal(18, 8), quantity)
      .input('avgPurchasePrice', sql.Decimal(18, 2), avgPurchasePrice)
      .query(`
        INSERT INTO Holdings (UserID, CryptoSymbol, Quantity, AvgPurchasePrice)
        OUTPUT INSERTED.*
        VALUES (@userId, @cryptoSymbol, @quantity, @avgPurchasePrice)
      `);

    return result.recordset[0];
  }

  static async update(userId: number, cryptoSymbol: string, quantity: number, avgPurchasePrice: number): Promise<void> {
    const pool = await getPool();

    await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .input('quantity', sql.Decimal(18, 8), quantity)
      .input('avgPurchasePrice', sql.Decimal(18, 2), avgPurchasePrice)
      .query(`
        UPDATE Holdings
        SET Quantity = @quantity, AvgPurchasePrice = @avgPurchasePrice
        WHERE UserID = @userId AND CryptoSymbol = @cryptoSymbol
      `);
  }

  static async delete(userId: number, cryptoSymbol: string): Promise<void> {
    const pool = await getPool();

    await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('cryptoSymbol', sql.NVarChar, cryptoSymbol.toUpperCase())
      .query('DELETE FROM Holdings WHERE UserID = @userId AND CryptoSymbol = @cryptoSymbol');
  }
}
