-- Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'PaperCryptoDB')
BEGIN
    CREATE DATABASE PaperCryptoDB;
END
GO

USE PaperCryptoDB;
GO

-- Users Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        UserID INT IDENTITY(1,1) PRIMARY KEY,
        Email NVARCHAR(255) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE()
    );

    CREATE INDEX IX_Users_Email ON Users(Email);
END
GO

-- Wallets Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Wallets')
BEGIN
    CREATE TABLE Wallets (
        WalletID INT IDENTITY(1,1) PRIMARY KEY,
        UserID INT NOT NULL,
        VirtualBalance DECIMAL(18,2) NOT NULL DEFAULT 10000.00,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_Wallets_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
        CONSTRAINT CHK_VirtualBalance CHECK (VirtualBalance >= 0)
    );

    CREATE INDEX IX_Wallets_UserID ON Wallets(UserID);
END
GO

-- Holdings Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Holdings')
BEGIN
    CREATE TABLE Holdings (
        HoldingID INT IDENTITY(1,1) PRIMARY KEY,
        UserID INT NOT NULL,
        CryptoSymbol NVARCHAR(20) NOT NULL,
        Quantity DECIMAL(18,8) NOT NULL,
        AvgPurchasePrice DECIMAL(18,2) NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        UpdatedAt DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_Holdings_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
        CONSTRAINT CHK_Quantity CHECK (Quantity >= 0),
        CONSTRAINT UQ_UserCrypto UNIQUE (UserID, CryptoSymbol)
    );

    CREATE INDEX IX_Holdings_UserID ON Holdings(UserID);
    CREATE INDEX IX_Holdings_CryptoSymbol ON Holdings(CryptoSymbol);
END
GO

-- Transactions Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Transactions')
BEGIN
    CREATE TABLE Transactions (
        TransactionID INT IDENTITY(1,1) PRIMARY KEY,
        UserID INT NOT NULL,
        CryptoSymbol NVARCHAR(20) NOT NULL,
        TransactionType NVARCHAR(10) NOT NULL,
        Quantity DECIMAL(18,8) NOT NULL,
        PriceAtTransaction DECIMAL(18,2) NOT NULL,
        TotalAmount DECIMAL(18,2) NOT NULL,
        TransactionDate DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_Transactions_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
        CONSTRAINT CHK_TransactionType CHECK (TransactionType IN ('buy', 'sell')),
        CONSTRAINT CHK_TransQuantity CHECK (Quantity > 0)
    );

    CREATE INDEX IX_Transactions_UserID ON Transactions(UserID);
    CREATE INDEX IX_Transactions_Date ON Transactions(TransactionDate DESC);
    CREATE INDEX IX_Transactions_CryptoSymbol ON Transactions(CryptoSymbol);
END
GO

-- Trigger to update UpdatedAt timestamp
IF OBJECT_ID('TR_Users_UpdatedAt', 'TR') IS NOT NULL
    DROP TRIGGER TR_Users_UpdatedAt;
GO

CREATE TRIGGER TR_Users_UpdatedAt
ON Users
AFTER UPDATE
AS
BEGIN
    UPDATE Users
    SET UpdatedAt = GETDATE()
    FROM Users u
    INNER JOIN inserted i ON u.UserID = i.UserID;
END
GO

-- Trigger to update Wallets UpdatedAt timestamp
IF OBJECT_ID('TR_Wallets_UpdatedAt', 'TR') IS NOT NULL
    DROP TRIGGER TR_Wallets_UpdatedAt;
GO

CREATE TRIGGER TR_Wallets_UpdatedAt
ON Wallets
AFTER UPDATE
AS
BEGIN
    UPDATE Wallets
    SET UpdatedAt = GETDATE()
    FROM Wallets w
    INNER JOIN inserted i ON w.WalletID = i.WalletID;
END
GO

-- Trigger to update Holdings UpdatedAt timestamp
IF OBJECT_ID('TR_Holdings_UpdatedAt', 'TR') IS NOT NULL
    DROP TRIGGER TR_Holdings_UpdatedAt;
GO

CREATE TRIGGER TR_Holdings_UpdatedAt
ON Holdings
AFTER UPDATE
AS
BEGIN
    UPDATE Holdings
    SET UpdatedAt = GETDATE()
    FROM Holdings h
    INNER JOIN inserted i ON h.HoldingID = i.HoldingID;
END
GO

PRINT 'Database schema created successfully!';
