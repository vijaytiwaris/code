# Complete Auth System APIs - Postman Testing Guide

## 🎯 Important: Existing APIs (Already Working)

### Login (Already Tested ✅)
**POST** `http://localhost:3000/api/users/login`
- Ye API pehle se working hai
- Isko use karo login ke liye

### Create Account (Already Tested ✅)
**POST** `http://localhost:3000/api/users/create-account`
- Ye API pehle se working hai
- Account create hote hi automatically verification email send hoti hai (agar email service setup hai)

---

## 📋 New Auth Endpoints (Additional Features)

### Base URL
```
http://localhost:3000/api/auth
```

**Note:** Ye sab NEW endpoints hain - existing `/api/users/login` ko use karo login ke liye!

### 1. Email Verification
**POST** `/verify-email`

Verify email address with token sent via email.

**Request Body:**
```json
{
  "token": "verification-token-from-email"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "data": null
}
```

---

### 2. Resend Verification Email
**POST** `/resend-verification`

Resend email verification link.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Verification email sent successfully",
  "data": null
}
```

---

### 3. Forgot Password
**POST** `/forgot-password`

Send password reset email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):** (Always returns success for security)
```json
{
  "success": true,
  "message": "If the email exists, a password reset link has been sent",
  "data": null
}
```

---

### 4. Reset Password
**POST** `/reset-password`

Reset password using token from email.

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "password": "NewPassword123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": null
}
```

---

### 5. Change Password (Protected)
**POST** `/change-password`

Change password for authenticated user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully",
  "data": null
}
```

---

### 6. Refresh Token
**POST** `/refresh-token`

Get new access token using refresh token (with rotation).

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token-here"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "new-access-token",
    "refreshToken": "new-refresh-token",
    "expiresIn": 604800
  }
}
```

**Note:** Old refresh token is automatically revoked (rotation).

---

### 7. Logout (Protected)
**POST** `/logout`

Logout and revoke refresh token(s).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body (optional):**
```json
{
  "refreshToken": "refresh-token-to-revoke"
}
```

**If no refreshToken provided, all user tokens are revoked.**

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null
}
```

---

### 8. Get User Sessions (Protected)
**GET** `/sessions`

Get all active sessions for authenticated user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Sessions retrieved successfully",
  "data": {
    "sessions": [
      {
        "id": "session-uuid",
        "deviceInfo": "Mozilla/5.0...",
        "ipAddress": "192.168.1.1",
        "createdAt": "2024-01-15T10:00:00.000Z",
        "expiresAt": "2024-02-15T10:00:00.000Z"
      }
    ]
  }
}
```

---

### 9. Revoke Session (Protected)
**DELETE** `/sessions/:sessionId`

Revoke a specific session.

**Headers:**
```
Authorization: Bearer <access_token>
```

**URL Parameter:**
- `sessionId` - Session UUID

**Success Response (200):**
```json
{
  "success": true,
  "message": "Session revoked successfully",
  "data": null
}
```

---

## 🧪 Complete Testing Flow (Step by Step)

### Step 1: Create Account (Use Existing API ✅)
**POST** `http://localhost:3000/api/users/create-account`

**Request Body:**
```json
{
  "username": "test_user",
  "email": "test@example.com",
  "password": "Test1234",
  "firstName": "Test",
  "lastName": "User"
}
```

**Response:**
- Account create ho jayega
- **Automatically verification email send hogi** (agar email service setup hai)
- Agar email service setup nahi hai, to token database me save ho jayega

### Step 2: Get Verification Token

**Option A:** Email me check karo (agar email service setup hai)
- Email me verification link milega
- Link se token extract karo ya database se directly token le lo

**Option B:** Database se directly token lo (testing ke liye)
```sql
-- PostgreSQL me ye query run karo
SELECT token, expires_at, token_type 
FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
ORDER BY created_at DESC 
LIMIT 1;
```

### Step 3: Verify Email (New API)
**POST** `http://localhost:3000/api/auth/verify-email`

**Request Body:**
```json
{
  "token": "token-from-step-2"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "data": null
}
```

### Step 4: Login (Use Existing API ✅)
**POST** `http://localhost:3000/api/users/login`

**Request Body:**
```json
{
  "username": "test_user",
  "password": "Test1234"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**⚠️ Important:** Access token aur refresh token save karo!

### Step 5: Use Protected APIs
**Headers me add karo:**
```
Authorization: Bearer <access_token>
```

**Protected APIs:**
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PUT /api/users/profile/image`
- `POST /api/auth/change-password`
- `POST /api/auth/logout`
- `GET /api/auth/sessions`

### Step 6: Refresh Token (New API - When Access Token Expires)
**POST** `http://localhost:3000/api/auth/refresh-token`

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token-from-login"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-access-token",
    "refreshToken": "new-refresh-token",
    "expiresIn": 604800
  }
}
```

**Note:** Old refresh token automatically revoked ho jayega (rotation)

### Step 7: Logout (New API)
**POST** `http://localhost:3000/api/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body (optional):**
```json
{
  "refreshToken": "refresh-token-to-revoke"
}
```
**Ya body empty rakho** - sab tokens revoke ho jayenge

---

## 🔐 Password Reset Flow

### Step 1: Forgot Password
```
POST http://localhost:3000/api/auth/forgot-password
Body: { "email": "user@example.com" }
```

### Step 2: Check Email
→ Reset token mil jayega email me

### Step 3: Reset Password
```
POST http://localhost:3000/api/auth/reset-password
Body: {
  "token": "reset-token-from-email",
  "password": "NewPassword123"
}
```

---

## 📝 Quick Copy-Paste Examples

### Verify Email:
```json
{
  "token": "your-verification-token"
}
```

### Forgot Password:
```json
{
  "email": "user@example.com"
}
```

### Reset Password:
```json
{
  "token": "reset-token-here",
  "password": "NewPassword123"
}
```

### Change Password:
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

### Refresh Token:
```json
{
  "refreshToken": "your-refresh-token"
}
```

### Logout:
```json
{
  "refreshToken": "refresh-token-to-revoke"
}
```
(Optional - leave empty to revoke all tokens)

---

## 📧 Email Verification - Kab Use Hoga?

### Scenario 1: Normal Flow (Email Service Setup Hai)
1. **Account Create** → Verification email automatically send hogi
2. **User Email Check Kare** → Verification link milega
3. **Link Click Kare** → Email verify ho jayega

### Scenario 2: Testing (Email Service Setup Nahi Hai)
1. **Account Create** → Token database me save ho jayega
2. **Database se token lo:**
   ```sql
   SELECT token FROM users.user_tokens 
   WHERE token_type = 'email_verification' 
   AND is_used = false 
   ORDER BY created_at DESC LIMIT 1;
   ```
3. **Verify Email API call karo** with token

### Scenario 3: Email Service Setup Karna Hai

**.env file me add karo:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@yourapp.com
FROM_NAME=Your App Name
FRONTEND_URL=http://localhost:3000
```

**Gmail ke liye App Password:**
1. Google Account → Security
2. 2-Step Verification enable karo
3. App Passwords generate karo
4. Woh password use karo `SMTP_PASS` me

---

## ⚠️ Important Notes

1. **Existing APIs Working:** `/api/users/login` aur `/api/users/create-account` pehle se tested hain ✅
2. **New APIs:** `/api/auth/*` ye additional features hain
3. **Email Verification:** 
   - Account create hote hi automatically email send hoti hai (agar email service setup hai)
   - Agar email service nahi hai, to token database me save hota hai
   - Database se directly token le kar verify kar sakte ho
4. **Token Expiry:** 
   - Verification token: 24 hours
   - Reset token: 1 hour
   - Refresh token: 30 days
5. **Token Rotation:** Refresh token use karne pe automatically new token generate hota hai, old wala revoke ho jata hai
6. **Security:** Forgot password me email existence reveal nahi hota (security best practice)

---

## 🚀 Database Setup Required

Pehle tokens table create karein:
```bash
psql -U postgres -d postgres -f scripts/add-auth-tokens-table.sql
```

---

**Sab APIs ready hain! Test karo aur dekho!** 🎉



