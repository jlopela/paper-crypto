import { sql, getPool } from '../config/database';
import bcrypt from 'bcrypt';

export interface User {
  UserID: number;
  Email: string;
  PasswordHash: string;
  CreatedAt: Date;
  UpdatedAt: Date;
}

export interface UserInput {
  email: string;
  password: string;
}

export class UserModel {
  static async create(email: string, password: string): Promise<User> {
    const pool = await getPool();
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool
      .request()
      .input('email', sql.NVarChar, email)
      .input('passwordHash', sql.NVarChar, hashedPassword)
      .query(`
        INSERT INTO Users (Email, PasswordHash)
        OUTPUT INSERTED.*
        VALUES (@email, @passwordHash)
      `);

    return result.recordset[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE Email = @email');

    return result.recordset[0] || null;
  }

  static async findById(userId: number): Promise<User | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input('userId', sql.Int, userId)
      .query('SELECT * FROM Users WHERE UserID = @userId');

    return result.recordset[0] || null;
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
