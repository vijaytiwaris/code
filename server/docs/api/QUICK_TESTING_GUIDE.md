# Quick Testing Guide - Step by Step

## ✅ Already Working APIs (Use These)

### 1. Create Account
```
POST http://localhost:3000/api/users/create-account
Content-Type: application/json

Body:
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
- Verification email automatically send hogi (agar email service setup hai)
- Agar email nahi jaye, to token database me save ho jayega

### 2. Login (Use This - Already Tested ✅)
```
POST http://localhost:3000/api/users/login
Content-Type: application/json

Body:
{
  "username": "test_user",
  "password": "Test1234"
}
```

**Response:**
- `accessToken` aur `refreshToken` mil jayega
- In tokens ko save karo!

---

## 🆕 New Additional APIs

### 3. Verify Email (Optional - Agar Verify Karna Hai)

**Pehle token get karo:**
```sql
-- PostgreSQL me run karo
SELECT token FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
ORDER BY created_at DESC LIMIT 1;
```

**Phir verify karo:**
```
POST http://localhost:3000/api/auth/verify-email
Content-Type: application/json

Body:
{
  "token": "token-from-database-or-email"
}
```

### 4. Refresh Token (Agar Access Token Expire Ho Jaye)
```
POST http://localhost:3000/api/auth/refresh-token
Content-Type: application/json

Body:
{
  "refreshToken": "refresh-token-from-login-response"
}
```

**Response:**
- New `accessToken` aur `refreshToken` mil jayega
- Old refresh token automatically revoked ho jayega

### 5. Logout
```
POST http://localhost:3000/api/auth/logout
Authorization: Bearer <access_token>
Content-Type: application/json

Body:
{
  "refreshToken": "refresh-token-to-revoke"
}
```

**Ya body empty rakho** - sab tokens revoke ho jayenge

### 6. Change Password (Protected)
```
POST http://localhost:3000/api/auth/change-password
Authorization: Bearer <access_token>
Content-Type: application/json

Body:
{
  "currentPassword": "Test1234",
  "newPassword": "NewPassword123"
}
```

### 7. Forgot Password
```
POST http://localhost:3000/api/auth/forgot-password
Content-Type: application/json

Body:
{
  "email": "test@example.com"
}
```

**Response:**
- Reset email send hogi (agar email service setup hai)
- Ya token database me save ho jayega

### 8. Reset Password
```
POST http://localhost:3000/api/auth/reset-password
Content-Type: application/json

Body:
{
  "token": "reset-token-from-email-or-database",
  "password": "NewPassword123"
}
```

### 9. Get Sessions (Protected)
```
GET http://localhost:3000/api/auth/sessions
Authorization: Bearer <access_token>
```

### 10. Revoke Session (Protected)
```
DELETE http://localhost:3000/api/auth/sessions/:sessionId
Authorization: Bearer <access_token>
```

---

## 📧 Email Verification - Complete Flow

### Kya Hota Hai:

1. **Account Create:**
   ```
   POST /api/users/create-account
   ```
   → Account create
   → **Automatically verification token generate hota hai**
   → **Email send hoti hai** (agar email service setup hai)

2. **Email Service Setup Hai:**
   - User ko email me verification link milega
   - Link click kare ya token copy karke verify kare

3. **Email Service Setup Nahi Hai (Testing):**
   - Token database me save ho jayega
   - Database query se token le kar verify karo:
   ```sql
   SELECT token FROM users.user_tokens 
   WHERE token_type = 'email_verification' 
   AND is_used = false 
   ORDER BY created_at DESC LIMIT 1;
   ```

4. **Verify Email:**
   ```
   POST /api/auth/verify-email
   Body: { "token": "token-here" }
   ```
   → Email verified status update ho jayega

---

## 🎯 Minimum Testing (Without Email Service)

1. **Create Account** ✅
2. **Database se verification token lo** (SQL query)
3. **Verify Email** (token use karke)
4. **Login** ✅
5. **Test Protected APIs** (access token use karke)

---

## 📝 Quick SQL Queries (Testing ke liye)

### Get Verification Token:
```sql
SELECT token, expires_at, created_at 
FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
AND expires_at > CURRENT_TIMESTAMP
ORDER BY created_at DESC 
LIMIT 1;
```

### Get Reset Token:
```sql
SELECT token, expires_at, created_at 
FROM users.user_tokens 
WHERE token_type = 'password_reset' 
AND is_used = false 
AND expires_at > CURRENT_TIMESTAMP
ORDER BY created_at DESC 
LIMIT 1;
```

### Get Active Sessions:
```sql
SELECT id, device_info, ip_address, created_at, expires_at
FROM users.refresh_tokens
WHERE user_id = '<user-id>'
AND is_revoked = false
AND expires_at > CURRENT_TIMESTAMP
ORDER BY created_at DESC;
```

---

## ✅ Testing Checklist

- [ ] Create Account - Working? ✅
- [ ] Login - Working? ✅
- [ ] Get Verification Token from DB
- [ ] Verify Email - Working?
- [ ] Refresh Token - Working?
- [ ] Logout - Working?
- [ ] Change Password - Working?
- [ ] Forgot Password - Working?
- [ ] Reset Password - Working?
- [ ] Get Sessions - Working?

---

**Important:** `/api/users/login` pehle se tested hai - isko use karo! 🎯

