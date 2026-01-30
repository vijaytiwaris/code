# Email Verification Testing Guide (Without Email Service)

## 📧 Local Testing - Database se Token Le Kar Verify Karein

Jab email service setup nahi hai, to verification token database me automatically save hota hai. Database se directly token le kar verify kar sakte ho.

---

## 🚀 Quick Testing Steps

### Step 1: Account Create Karein (API ya SQL)

**Via API:**
```
POST http://localhost:3000/api/users/create-account
Body: {
  "username": "test_user",
  "email": "test@example.com",
  "password": "Test1234",
  "firstName": "Test",
  "lastName": "User"
}
```

**Ya SQL se directly:**
```sql
-- Check if account created
SELECT id, username, email FROM users.users_credentials 
WHERE email = 'test@example.com';
```

---

### Step 2: Database se Verification Token Lo

**PostgreSQL me ye query run karo:**

```sql
-- Latest verification token get karo
SELECT 
    token,
    expires_at,
    created_at
FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
AND expires_at > CURRENT_TIMESTAMP
ORDER BY created_at DESC 
LIMIT 1;
```

**Ya specific user ka token:**
```sql
-- User email se token
SELECT ut.token
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
WHERE uc.email = 'test@example.com'
AND ut.token_type = 'email_verification'
AND ut.is_used = false
AND ut.expires_at > CURRENT_TIMESTAMP
ORDER BY ut.created_at DESC
LIMIT 1;
```

---

### Step 3: Token Copy Karo

Query result se `token` copy karo. Example:
```
abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567
```

---

### Step 4: Verify Email API Call Karein

**Postman me:**
```
POST http://localhost:3000/api/auth/verify-email
Content-Type: application/json

Body:
{
  "token": "abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "your-token-from-database"
  }'
```

---

### Step 5: Verification Check Karein

**Database me check karo:**
```sql
-- Check email verified status
SELECT 
    uc.email,
    uai.email_verified,
    uai.account_status
FROM users.users_credentials uc
JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uc.email = 'test@example.com';
```

**Expected Result:**
```
email_verified = true ✅
```

---

## 📋 Complete SQL Queries File

**File:** `scripts/email-verification-queries.sql`

Is file me sab useful queries hain:
- Latest token get karna
- User verification status check karna
- Token expiry check karna
- Cleanup queries
- Helper functions

---

## 🔄 Complete Flow Example

### 1. Account Create
```bash
# API call
POST /api/users/create-account
```

### 2. Get Token (SQL)
```sql
SELECT token 
FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
ORDER BY created_at DESC 
LIMIT 1;
```

### 3. Verify Email (API)
```bash
POST /api/auth/verify-email
Body: { "token": "copied-token" }
```

### 4. Check Status (SQL)
```sql
SELECT email_verified 
FROM users.users_account_info uai
JOIN users.users_credentials uc ON uai.user_id = uc.id
WHERE uc.email = 'test@example.com';
```

---

## 💡 Tips

1. **Token Expiry:** Tokens 24 hours ke liye valid hote hain
2. **Used Tokens:** Ek token sirf ek baar use ho sakta hai
3. **Multiple Tokens:** Ek user ke multiple active tokens ho sakte hain (latest use karo)
4. **Cleanup:** Expired tokens automatically cleanup ho sakte hain

---

## 🛠️ Useful SQL Queries

### Check All Unverified Users:
```sql
SELECT 
    uc.email,
    uc.created_at,
    uai.email_verified
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uai.email_verified = false OR uai.email_verified IS NULL
ORDER BY uc.created_at DESC;
```

### Get Token with User Info:
```sql
SELECT 
    uc.email,
    uc.username,
    ut.token,
    ut.expires_at,
    EXTRACT(EPOCH FROM (ut.expires_at - CURRENT_TIMESTAMP))/3600 as hours_left
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
WHERE ut.token_type = 'email_verification'
AND ut.is_used = false
AND ut.expires_at > CURRENT_TIMESTAMP
ORDER BY ut.created_at DESC;
```

---

## ✅ Testing Checklist

- [ ] Account created?
- [ ] Token database me save hua?
- [ ] Token successfully copy kiya?
- [ ] Verify email API call successful?
- [ ] Email verified status = true?

---

**Sab queries `scripts/email-verification-queries.sql` me hain!** 📝

