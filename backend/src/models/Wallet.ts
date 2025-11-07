import { sql, getPool } from '../config/database';

export interface Wallet {
  WalletID: number;
  UserID: number;
  VirtualBalance: number;
  CreatedAt: Date;
  UpdatedAt: Date;
}

export class WalletModel {
  static async create(userId: number, initialBalance: number = 10000): Promise<Wallet> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('virtualBalance', sql.Decimal(18, 2), initialBalance)
      .query(`
        INSERT INTO Wallets (UserID, VirtualBalance)
        OUTPUT INSERTED.*
        VALUES (@userId, @virtualBalance)
      `);

    return result.recordset[0];
  }

  static async findByUserId(userId: number): Promise<Wallet | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .query('SELECT * FROM Wallets WHERE UserID = @userId');

    return result.recordset[0] || null;
  }

  static async updateBalance(userId: number, newBalance: number): Promise<void> {
    const pool = await getPool();

    await pool
      .request()
      .input('userId', sql.Int, userId)
      .input('newBalance', sql.Decimal(18, 2), newBalance)
      .query('UPDATE Wallets SET VirtualBalance = @newBalance WHERE UserID = @userId');
  }

  static async getBalance(userId: number): Promise<number> {
    const wallet = await this.findByUserId(userId);
    return wallet ? wallet.VirtualBalance : 0;
  }
}
