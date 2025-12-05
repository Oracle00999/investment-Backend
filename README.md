# 💰 Crypto Investment Platform API

## Overview

This is a robust and secure backend API for a cryptocurrency investment platform, built with Node.js, Express, and Mongoose. It features a complete user authentication system, investment management with profit calculation, transaction processing, and a comprehensive admin panel for system oversight and user management.

## Features

- **User Authentication**: Secure user registration, login, email verification, password reset, and session management using JWT.
- **Admin Management**: Dedicated endpoints for administrators to manage users, transactions, investment plans, and deposit addresses.
- **Investment System**: Users can browse active investment plans, create new investments, and track their portfolio. Automated profit calculation is handled via cron jobs.
- **Transaction Processing**: Users can initiate deposit requests and withdrawal requests. Admin confirmation is required for both, ensuring secure fund movement.
- **Referral System**: Users can refer others and earn commissions on their referrals' deposits.
- **Email Notifications**: Automated emails for account verification, welcome, password resets, deposit confirmations, withdrawal processing, profit earnings, and admin notifications.
- **Security & Performance**: Implemented with bcrypt for password hashing, JWT for authentication, express-rate-limit for abuse prevention, and CORS for cross-origin resource sharing.
- **Database Management**: Utilizes MongoDB with Mongoose for efficient and scalable data storage.

## Getting Started

To get this project up and running on your local machine, follow these steps.

### Installation

1.  **Clone the Repository**:
    ```bash
    git clone <repository-url>
    cd <project-directory>
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Seed Investment Plans (Optional)**:
    To populate the database with initial investment plans, run:
    ```bash
    node seedPlans.js
    ```

### Environment Variables

Create a `.env` file in the root directory and populate it with the following required variables:

```dotenv
PORT=5000
NODE_ENV=development

# MongoDB URI
MONGODB_URI=mongodb://127.0.0.1:27017/crypto_investment_db

# JWT Secret for token generation
JWT_SECRET=your_super_secret_jwt_key

# JWT Expiration time (e.g., 1h, 1d, 30d)
JWT_EXPIRE=30d

# Client URL for email links (e.g., your frontend URL)
CLIENT_URL=http://localhost:3000

# Email service configuration (Nodemailer example)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_mailtrap_username
EMAIL_PASS=your_mailtrap_password
FROM_NAME="Crypto Investment"
FROM_EMAIL=no-reply@cryptoinvest.com

# Admin Email for notifications
ADMIN_EMAIL=admin@cryptoinvest.com

# RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxx (Uncomment and use if switching to Resend)
```

### Running the Application

To start the server:

- **Development Mode**:
  ```bash
  npm run dev
  ```
- **Production Mode**:
  `bash
    npm start
    `
  The server will typically run on `http://localhost:5000`.

## API Documentation

### Base URL

`http://localhost:5000/api` (or your deployed backend URL)

### Authentication

Most endpoints require a JSON Web Token (JWT) in the `Authorization` header: `Bearer <token>`.

### Endpoints

#### GET /

**Overview**: Provides a basic status message for the API.
**Request**: No payload.
**Response**:

```json
{
  "message": "Crypto Investment Platform API",
  "version": "1.0.0"
}
```

**Errors**:

- 500: Server error

#### POST /api/auth/register

**Overview**: Registers a new user. Includes email verification and optional referral handling.
**Request**:

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "Password123",
  "referralCode": "OPTIONAL_REFERRAL_CODE"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Registration successful! Please check your email to verify your account.",
  "data": {
    "id": "651a8b7a4d2c3e1f0b9a8c7d",
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "referralCode": "ABCDEF",
    "isVerified": false
  }
}
```

**Errors**:

- 400: User already exists, invalid email, password less than 6 characters, name invalid.
- 500: Server error during registration or email sending failure.

#### GET /api/auth/verify-email/:token

**Overview**: Verifies a user's email address using a token received in their email.
**Request**: No payload. Token in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Email verified successfully! You can now login to your account."
}
```

**Errors**:

- 400: Invalid/expired token.
- 500: Server error during verification.

#### POST /api/auth/login

**Overview**: Authenticates a user and returns a JWT.
**Request**:

```json
{
  "email": "jane.doe@example.com",
  "password": "Password123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1Ni...",
    "user": {
      "id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "accountBalance": 100.0,
      "referralEarnings": 10.0,
      "referralCount": 2,
      "totalDeposits": 500.0,
      "totalWithdrawals": 50.0,
      "activeDeposit": 200.0,
      "totalEarnings": 25.0,
      "referralCode": "ABCDEF"
    }
  }
}
```

**Errors**:

- 401: Invalid email or password, account suspended, email not verified.
- 500: Server error during login.

#### POST /api/auth/forgot-password

**Overview**: Initiates a password reset process by sending a reset link to the user's email.
**Request**:

```json
{
  "email": "jane.doe@example.com"
}
```

**Response**:

```json
{
  "success": true,
  "message": "If your email is registered, you will receive a password reset link shortly."
}
```

**Errors**:

- 500: Server error during password reset request.

#### POST /api/auth/reset-password/:token

**Overview**: Resets the user's password using a valid reset token.
**Request**:

```json
{
  "password": "NewStrongPassword456"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Errors**:

- 400: Invalid/expired reset token, password less than 6 characters.
- 500: Server error during password reset.

#### POST /api/auth/register-admin

**Overview**: Registers a new administrator user. This route can be used to set up initial admin accounts.
**Request**:

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "AdminPassword123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Admin account created successfully!",
  "data": {
    "id": "651a8b7a4d2c3e1f0b9a8c7d",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "isVerified": true
  }
}
```

**Errors**:

- 400: User already exists, invalid email, password less than 6 characters, name invalid.
- 500: Server error during admin registration.

#### GET /api/users/profile

**Overview**: Retrieves the authenticated user's profile information.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "user",
      "referralCode": "ABCDEF",
      "accountBalance": 100.0,
      "totalDeposits": 500.0,
      "totalWithdrawals": 50.0,
      "activeDeposit": 200.0,
      "totalEarnings": 25.0,
      "referralEarnings": 10.0,
      "referralCount": 2,
      "isVerified": true,
      "profile": {
        "avatar": "http://example.com/avatar.jpg",
        "phone": "+1234567890"
      }
    }
  }
}
```

**Errors**:

- 401: Not authorized (no token, invalid token, suspended account).
- 404: User not found.
- 500: Server error while fetching profile.

#### PUT /api/users/profile

**Overview**: Updates the authenticated user's profile information.
**Authentication**: Required (User or Admin)
**Request**:

```json
{
  "name": "Jane D. Smith",
  "avatar": "http://example.com/new_avatar.jpg",
  "phone": "+1987654321"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Jane D. Smith",
      "email": "jane.doe@example.com",
      "profile": {
        "avatar": "http://example.com/new_avatar.jpg",
        "phone": "+1987654321"
      }
    }
  }
}
```

**Errors**:

- 401: Not authorized.
- 404: User not found.
- 500: Server error while updating profile.

#### GET /api/users/dashboard

**Overview**: Retrieves key dashboard statistics for the authenticated user.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "data": {
    "dashboard": {
      "accountBalance": 100.0,
      "activeDeposit": 200.0,
      "totalEarnings": 25.0,
      "totalDeposits": 500.0,
      "totalWithdrawals": 50.0,
      "referralEarnings": 10.0,
      "referralCount": 2,
      "referralCode": "ABCDEF"
    }
  }
}
```

**Errors**:

- 401: Not authorized.
- 500: Server error while fetching dashboard data.

#### GET /api/investments/plans

**Overview**: Retrieves a list of all active investment plans.
**Authentication**: None
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Starter Plan",
      "description": "Perfect for beginners with quick returns",
      "roi": 10,
      "duration": 24,
      "durationUnit": "hours",
      "minAmount": 50,
      "maxAmount": 1000,
      "isActive": true,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 500: Server error while fetching investment plans.

#### GET /api/investments/my-investments

**Overview**: Retrieves all investments made by the authenticated user.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7e",
      "userId": "651a8b7a4d2c3e1f0b9a8c7d",
      "planId": {
        "_id": "651a8b7a4d2c3e1f0b9a8c7d",
        "name": "Starter Plan",
        "roi": 10,
        "duration": 24,
        "durationUnit": "hours"
      },
      "amount": 100,
      "expectedProfit": 10,
      "totalReturn": 110,
      "status": "active",
      "startDate": "2024-01-01T10:00:00.000Z",
      "endDate": "2024-01-02T10:00:00.000Z",
      "profitAdded": false,
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 500: Server error while fetching investments.

#### POST /api/investments

**Overview**: Creates a new investment for the authenticated user.
**Authentication**: Required (User or Admin)
**Request**:

```json
{
  "planId": "651a8b7a4d2c3e1f0b9a8c7d",
  "amount": 100
}
```

**Response**:

```json
{
  "success": true,
  "message": "Investment created successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7e",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "planId": "651a8b7a4d2c3e1f0b9a8c7d",
    "amount": 100,
    "expectedProfit": 10,
    "totalReturn": 110,
    "status": "active",
    "startDate": "2024-01-01T10:00:00.000Z",
    "endDate": "2024-01-02T10:00:00.000Z",
    "profitAdded": false,
    "createdAt": "2024-01-01T10:00:00.000Z",
    "updatedAt": "2024-01-01T10:00:00.000Z"
  }
}
```

**Errors**:

- 400: Invalid amount (outside plan limits), insufficient balance.
- 401: Not authorized.
- 404: Investment plan not found or inactive.
- 500: Server error while creating investment.

#### POST /api/investments/test-profit-calculation

**Overview**: Manually triggers the profit calculation service. **For testing/admin use only.**
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "message": "Profit calculation test completed. Processed 2 investments."
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Error during profit calculation test.

#### GET /api/transactions/deposit-addresses

**Overview**: Retrieves a list of active deposit addresses for various cryptocurrencies.
**Authentication**: None
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7f",
      "currency": "BTC",
      "address": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
      "network": "Bitcoin",
      "qrCode": "https://example.com/btc_qr.png",
      "isActive": true,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 500: Server error while fetching deposit addresses.

#### GET /api/transactions

**Overview**: Retrieves all transactions for the authenticated user.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c80",
      "userId": "651a8b7a4d2c3e1f0b9a8c7d",
      "type": "deposit",
      "amount": 200,
      "currency": "USD",
      "depositCurrency": "USDT",
      "depositAddress": "0x123...",
      "status": "completed",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 500: Server error while fetching transactions.

#### POST /api/transactions/deposit

**Overview**: Creates a new deposit request for the authenticated user.
**Authentication**: Required (User or Admin)
**Request**:

```json
{
  "amount": 200,
  "depositCurrency": "USDT"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Deposit request created successfully. Please send USDT to: 0x123...",
  "data": {
    "transaction": {
      "_id": "651a8b7a4d2c3e1f0b9a8c80",
      "userId": "651a8b7a4d2c3e1f0b9a8c7d",
      "type": "deposit",
      "amount": 200,
      "currency": "USD",
      "depositAddress": "0x123...",
      "depositCurrency": "USDT",
      "status": "pending",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    },
    "depositAddress": "0x123...",
    "currency": "USDT",
    "network": "ERC20",
    "qrCode": "https://example.com/usdt_qr.png"
  }
}
```

**Errors**:

- 400: Deposit currency not selected, no active deposit address for currency.
- 401: Not authorized.
- 500: Server error while creating deposit request.

#### POST /api/transactions/withdrawal

**Overview**: Creates a new withdrawal request for the authenticated user.
**Authentication**: Required (User or Admin)
**Request**:

```json
{
  "amount": 50,
  "walletAddress": "bc1qxy2kgdygjrsqtzq2n0yrf24pmhlc2g6y8x",
  "currency": "BTC",
  "network": "Bitcoin"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Withdrawal request created successfully for $50 USD to be sent as BTC. Please wait for admin approval.",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c81",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "type": "withdrawal",
    "amount": 50,
    "currency": "BTC",
    "network": "Bitcoin",
    "walletAddress": "bc1qxy2kgdygjrsqtzq2n0yrf24pmhlc2g6y8x",
    "status": "pending",
    "createdAt": "2024-01-01T11:00:00.000Z",
    "updatedAt": "2024-01-01T11:00:00.000Z"
  }
}
```

**Errors**:

- 400: Valid amount required, wallet address required, network required for crypto, insufficient USD balance.
- 401: Not authorized.
- 500: Server error while creating withdrawal request.

#### GET /api/referrals/stats

**Overview**: Retrieves referral statistics for the authenticated user, including their code, count, total earnings, and individual earning records.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "data": {
    "referralCode": "ABCDEF",
    "referralCount": 2,
    "totalEarnings": 15.0,
    "referralLink": "http://localhost:3000/register?ref=ABCDEF",
    "earnings": [
      {
        "_id": "651a8b7a4d2c3e1f0b9a8c82",
        "referrerId": "651a8b7a4d2c3e1f0b9a8c7d",
        "referredUserId": {
          "_id": "651a8b7a4d2c3e1f0b9a8c83",
          "name": "Referral One",
          "email": "ref1@example.com"
        },
        "amount": 10,
        "percentage": 10,
        "status": "paid",
        "createdAt": "2024-01-01T12:00:00.000Z",
        "updatedAt": "2024-01-01T12:00:00.000Z"
      }
    ]
  }
}
```

**Errors**:

- 401: Not authorized.
- 500: Server error while fetching referral stats.

#### GET /api/referrals/referred-users

**Overview**: Retrieves a list of users who were referred by the authenticated user.
**Authentication**: Required (User or Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c83",
      "name": "Referral One",
      "email": "ref1@example.com",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "accountBalance": 100,
      "totalDeposits": 100
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 500: Server error while fetching referred users.

#### GET /api/admin/users

**Overview**: Retrieves a list of all registered users.
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "user",
      "isVerified": true,
      "referralCode": "ABCDEF",
      "accountBalance": 100,
      "totalDeposits": 500,
      "totalWithdrawals": 50,
      "activeDeposit": 200,
      "totalEarnings": 25,
      "referralEarnings": 10,
      "referralCount": 2,
      "profile": {},
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while fetching users.

#### GET /api/admin/transactions/pending

**Overview**: Retrieves a list of all pending transactions (deposits and withdrawals).
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c80",
      "userId": {
        "_id": "651a8b7a4d2c3e1f0b9a8c7d",
        "name": "Jane Doe",
        "email": "jane.doe@example.com"
      },
      "type": "deposit",
      "amount": 200,
      "currency": "USD",
      "depositCurrency": "USDT",
      "depositAddress": "0x123...",
      "status": "pending",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while fetching pending transactions.

#### PUT /api/admin/transactions/deposit/:id/confirm

**Overview**: Confirms a pending deposit transaction. Updates user's account balance and total deposits, and pays referral commission if applicable.
**Authentication**: Required (Admin)
**Request**: No payload. Transaction ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Deposit confirmed successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c80",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "type": "deposit",
    "amount": 200,
    "currency": "USD",
    "depositCurrency": "USDT",
    "depositAddress": "0x123...",
    "status": "completed",
    "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
    "createdAt": "2024-01-01T10:00:00.000Z",
    "updatedAt": "2024-01-01T10:05:00.000Z"
  }
}
```

**Errors**:

- 400: Not a deposit transaction, transaction already processed.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Transaction not found.
- 500: Server error while confirming deposit.

#### PUT /api/admin/transactions/withdrawal/:id/process

**Overview**: Processes a pending withdrawal transaction. Updates user's total withdrawals. Funds are considered sent.
**Authentication**: Required (Admin)
**Request**: No payload. Transaction ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Withdrawal processed successfully. $50 USD sent as BTC.",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c81",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "type": "withdrawal",
    "amount": 50,
    "currency": "BTC",
    "network": "Bitcoin",
    "walletAddress": "bc1qxy2kgdygjrsqtzq2n0yrf24pmhlc2g6y8x",
    "status": "completed",
    "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
    "createdAt": "2024-01-01T11:00:00.000Z",
    "updatedAt": "2024-01-01T11:05:00.000Z"
  }
}
```

**Errors**:

- 400: Not a withdrawal transaction, transaction already processed.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Transaction not found.
- 500: Server error while processing withdrawal.

#### PUT /api/admin/transactions/deposit/:id/reject

**Overview**: Rejects a pending deposit transaction.
**Authentication**: Required (Admin)
**Request**: No payload. Transaction ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Deposit rejected successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c80",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "type": "deposit",
    "amount": 200,
    "currency": "USD",
    "depositCurrency": "USDT",
    "depositAddress": "0x123...",
    "status": "cancelled",
    "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
    "createdAt": "2024-01-01T10:00:00.000Z",
    "updatedAt": "2024-01-01T10:05:00.000Z"
  }
}
```

**Errors**:

- 400: Not a deposit transaction, transaction already processed.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Transaction not found.
- 500: Server error while rejecting deposit.

#### PUT /api/admin/transactions/withdrawal/:id/reject

**Overview**: Rejects a pending withdrawal transaction. Returns the held funds to the user's account balance.
**Authentication**: Required (Admin)
**Request**: No payload. Transaction ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Withdrawal rejected successfully. Funds returned to user balance.",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c81",
    "userId": "651a8b7a4d2c3e1f0b9a8c7d",
    "type": "withdrawal",
    "amount": 50,
    "currency": "BTC",
    "network": "Bitcoin",
    "walletAddress": "bc1qxy2kgdygjrsqtzq2n0yrf24pmhlc2g6y8x",
    "status": "cancelled",
    "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
    "createdAt": "2024-01-01T11:00:00.000Z",
    "updatedAt": "2024-01-01T11:05:00.000Z"
  }
}
```

**Errors**:

- 400: Not a withdrawal transaction, transaction already processed.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Transaction not found.
- 500: Server error while rejecting withdrawal.

#### GET /api/admin/investments

**Overview**: Retrieves a list of all investments made across all users.
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7e",
      "userId": {
        "_id": "651a8b7a4d2c3e1f0b9a8c7d",
        "name": "Jane Doe",
        "email": "jane.doe@example.com"
      },
      "planId": {
        "_id": "651a8b7a4d2c3e1f0b9a8c7d",
        "name": "Starter Plan",
        "roi": 10
      },
      "amount": 100,
      "expectedProfit": 10,
      "totalReturn": 110,
      "status": "active",
      "startDate": "2024-01-01T10:00:00.000Z",
      "endDate": "2024-01-02T10:00:00.000Z",
      "profitAdded": false,
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while fetching investments.

#### POST /api/admin/investment-plans

**Overview**: Creates a new investment plan.
**Authentication**: Required (Admin)
**Request**:

```json
{
  "name": "New VIP Plan",
  "description": "Exclusive plan for high rollers",
  "roi": 75,
  "duration": 14,
  "durationUnit": "days",
  "minAmount": 5000,
  "maxAmount": 50000,
  "isActive": true
}
```

**Response**:

```json
{
  "success": true,
  "message": "Investment plan created successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c84",
    "name": "New VIP Plan",
    "description": "Exclusive plan for high rollers",
    "roi": 75,
    "duration": 14,
    "durationUnit": "days",
    "minAmount": 5000,
    "maxAmount": 50000,
    "isActive": true,
    "createdAt": "2024-01-01T13:00:00.000Z",
    "updatedAt": "2024-01-01T13:00:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while creating investment plan.

#### GET /api/admin/investment-plans

**Overview**: Retrieves a list of all investment plans, including inactive ones.
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7d",
      "name": "Starter Plan",
      "description": "Perfect for beginners with quick returns",
      "roi": 10,
      "duration": 24,
      "durationUnit": "hours",
      "minAmount": 50,
      "maxAmount": 1000,
      "isActive": true,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while fetching investment plans.

#### DELETE /api/admin/investment-plans/:id

**Overview**: Deactivates (soft deletes) an investment plan.
**Authentication**: Required (Admin)
**Request**: No payload. Plan ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Investment plan disabled successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7d",
    "name": "Starter Plan",
    "isActive": false,
    "updatedAt": "2024-01-01T14:00:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Investment plan not found.
- 500: Server error while disabling investment plan.

#### PUT /api/admin/investment-plans/:id/activate

**Overview**: Activates an inactive investment plan.
**Authentication**: Required (Admin)
**Request**: No payload. Plan ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Investment plan activated successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7d",
    "name": "Starter Plan",
    "isActive": true,
    "updatedAt": "2024-01-01T14:05:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Investment plan not found.
- 500: Server error while activating investment plan.

#### POST /api/admin/deposit-addresses

**Overview**: Adds a new deposit address for a cryptocurrency.
**Authentication**: Required (Admin)
**Request**:

```json
{
  "currency": "BTC",
  "address": "1G1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
  "network": "Bitcoin",
  "qrCode": "https://example.com/btc_qr_new.png"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Deposit address added successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c85",
    "currency": "BTC",
    "address": "1G1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    "network": "Bitcoin",
    "qrCode": "https://example.com/btc_qr_new.png",
    "isActive": true,
    "createdAt": "2024-01-01T15:00:00.000Z",
    "updatedAt": "2024-01-01T15:00:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while adding deposit address.

#### GET /api/admin/deposit-addresses

**Overview**: Retrieves a list of all deposit addresses, including inactive ones.
**Authentication**: Required (Admin)
**Request**: No payload.
**Response**:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "651a8b7a4d2c3e1f0b9a8c7f",
      "currency": "BTC",
      "address": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
      "network": "Bitcoin",
      "qrCode": "https://example.com/btc_qr.png",
      "isActive": true,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 500: Server error while fetching deposit addresses.

#### DELETE /api/admin/deposit-addresses/:id

**Overview**: Deactivates (soft deletes) a deposit address.
**Authentication**: Required (Admin)
**Request**: No payload. Address ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Deposit address disabled successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7f",
    "currency": "BTC",
    "isActive": false,
    "updatedAt": "2024-01-01T16:00:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Deposit address not found.
- 500: Server error while disabling deposit address.

#### PUT /api/admin/deposit-addresses/:id/activate

**Overview**: Activates an inactive deposit address.
**Authentication**: Required (Admin)
**Request**: No payload. Address ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "Deposit address activated successfully",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7f",
    "currency": "BTC",
    "isActive": true,
    "updatedAt": "2024-01-01T16:05:00.000Z"
  }
}
```

**Errors**:

- 401: Not authorized.
- 403: Not authorized as admin.
- 404: Deposit address not found.
- 500: Server error while activating deposit address.

#### PUT /api/admin/users/:id/suspend

**Overview**: Suspends a user account, preventing them from logging in.
**Authentication**: Required (Admin)
**Request**:

```json
{
  "reason": "Violation of terms of service"
}
```

**Response**:

```json
{
  "success": true,
  "message": "User jane.doe@example.com has been suspended",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7d",
    "email": "jane.doe@example.com",
    "isActive": false,
    "suspendedAt": "2024-01-01T17:00:00.000Z",
    "suspendedBy": "651a8b7a4d2c3e1f0b9a8c90",
    "suspensionReason": "Violation of terms of service"
  }
}
```

**Errors**:

- 400: Cannot suspend own account, user already suspended.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: User not found.
- 500: Server error while suspending user.

#### PUT /api/admin/users/:id/activate

**Overview**: Activates a suspended user account.
**Authentication**: Required (Admin)
**Request**: No payload. User ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "User jane.doe@example.com has been activated",
  "data": {
    "_id": "651a8b7a4d2c3e1f0b9a8c7d",
    "email": "jane.doe@example.com",
    "isActive": true,
    "suspendedAt": null,
    "suspendedBy": null,
    "suspensionReason": null
  }
}
```

**Errors**:

- 400: User already active.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: User not found.
- 500: Server error while activating user.

#### DELETE /api/admin/users/:id

**Overview**: Permanently deletes a user account and associated data.
**Authentication**: Required (Admin)
**Request**: No payload. User ID in URL path.
**Response**:

```json
{
  "success": true,
  "message": "User jane.doe@example.com has been deleted permanently"
}
```

**Errors**:

- 400: Cannot delete own account, cannot delete user with active investments.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: User not found.
- 500: Server error while deleting user.

#### PUT /api/admin/users/:id/fund

**Overview**: Manually funds a user's account balance. Creates a deposit transaction record.
**Authentication**: Required (Admin)
**Request**:

```json
{
  "amount": 500,
  "note": "Manual top-up for a loyal customer"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Successfully funded $500 to jane.doe@example.com's account",
  "data": {
    "user": {
      "id": "651a8b7a4d2c3e1f0b9a8c7d",
      "email": "jane.doe@example.com",
      "newBalance": 600
    },
    "transaction": {
      "_id": "651a8b7a4d2c3e1f0b9a8c86",
      "userId": "651a8b7a4d2c3e1f0b9a8c7d",
      "type": "deposit",
      "amount": 500,
      "currency": "USD",
      "status": "completed",
      "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
      "depositNote": "Manual top-up for a loyal customer",
      "createdAt": "2024-01-01T18:00:00.000Z",
      "updatedAt": "2024-01-01T18:00:00.000Z"
    }
  }
}
```

**Errors**:

- 400: Valid amount required.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: User not found.
- 500: Server error while funding user account.

#### PUT /api/admin/users/:id/deduct

**Overview**: Manually deducts from a user's account balance. Creates a withdrawal transaction record.
**Authentication**: Required (Admin)
**Request**:

```json
{
  "amount": 25,
  "note": "Correction for over-credited profit"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Successfully deducted $25 from jane.doe@example.com's account",
  "data": {
    "user": {
      "id": "651a8b7a4d2c3e1f0b9a8c7d",
      "email": "jane.doe@example.com",
      "newBalance": 75
    },
    "transaction": {
      "_id": "651a8b7a4d2c3e1f0b9a8c87",
      "userId": "651a8b7a4d2c3e1f0b9a8c7d",
      "type": "withdrawal",
      "amount": 25,
      "currency": "USD",
      "status": "completed",
      "approvedBy": "651a8b7a4d2c3e1f0b9a8c90",
      "withdrawalNote": "Correction for over-credited profit",
      "createdAt": "2024-01-01T18:05:00.000Z",
      "updatedAt": "2024-01-01T18:05:00.000Z"
    }
  }
}
```

**Errors**:

- 400: Valid amount required, insufficient balance.
- 401: Not authorized.
- 403: Not authorized as admin.
- 404: User not found.
- 500: Server error while deducting from user account.

## Technologies Used

| Technology                                                             | Category       | Description                                                |
| :--------------------------------------------------------------------- | :------------- | :--------------------------------------------------------- |
| [Node.js](https://nodejs.org/)                                         | Runtime        | Server-side JavaScript runtime environment.                |
| [Express](https://expressjs.com/)                                      | Framework      | Fast, unopinionated, minimalist web framework for Node.js. |
| [Mongoose](https://mongoosejs.com/)                                    | ODM            | MongoDB object data modeling for Node.js.                  |
| [MongoDB](https://www.mongodb.com/)                                    | Database       | NoSQL database for flexible data storage.                  |
| [JWT](https://jwt.io/)                                                 | Authentication | JSON Web Tokens for secure API authentication.             |
| [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js)                      | Security       | Password hashing library.                                  |
| [Nodemailer](https://nodemailer.com/)                                  | Email          | Module for sending emails from Node.js applications.       |
| [node-cron](https://www.npmjs.com/package/node-cron)                   | Scheduling     | Task scheduler for running jobs at specified intervals.    |
| [express-rate-limit](https://www.npmjs.com/package/express-rate-limit) | Security       | Basic rate-limiting middleware for Express.                |
| [CORS](https://www.npmjs.com/package/cors)                             | Security       | Middleware for enabling Cross-Origin Resource Sharing.     |
| [Dotenv](https://www.npmjs.com/package/dotenv)                         | Configuration  | Loads environment variables from a `.env` file.            |
| [Validator](https://www.npmjs.com/package/validator)                   | Validation     | A library of string validators and sanitizers.             |

## Usage

After successfully installing and running the server, you can interact with the API using tools like Postman, Insomnia, or by integrating it with a frontend application.

1.  **Register a User**: Make a `POST` request to `/api/auth/register` with user details.
2.  **Verify Email**: Check the email inbox for the verification link and click it or use the token to hit the `/api/auth/verify-email/:token` endpoint.
3.  **Login**: Make a `POST` request to `/api/auth/login` to obtain a JWT token.
4.  **Access Protected Routes**: Include the obtained JWT token in the `Authorization: Bearer <token>` header for all authenticated endpoints.
5.  **Admin Functions**: To access admin routes, register an admin user via `/api/auth/register-admin` (only once, or if you lose the admin account). Then log in as admin and use the admin token.

Example: Fetching User Profile after login

```bash
curl -X GET \
  http://localhost:5000/api/users/profile \
  -H 'Accept: application/json' \
  -H 'Authorization: Bearer <YOUR_JWT_TOKEN>'
```

Example: Creating an Investment

```bash
curl -X POST \
  http://localhost:5000/api/investments \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <YOUR_JWT_TOKEN>' \
  -d '{
    "planId": "651a8b7a4d2c3e1f0b9a8c7d",
    "amount": 100
  }'
```

## License

This project is not currently licensed. Please contact the author for licensing information.

## Author Info

Developed with dedication by a passionate developer.

---

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-blue?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4.x%2B-green?logo=mongodb)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-^9.0.0-red?logo=mongoose)](https://mongoosejs.com/)
[![License: Unlicensed](https://img.shields.io/badge/License-Unlicensed-lightgrey.svg)](https://opensource.org/licenses/unlicense)
[![Last Commit](https://img.shields.io/github/last-commit/your_github_username/repo_name?color=orange)](https://github.com/your_github_username/repo_name)
[![Top Language](https://img.shields.io/github/languages/top/your_github_username/repo_name)](https://github.com/your_github_username/repo_name)

[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)
