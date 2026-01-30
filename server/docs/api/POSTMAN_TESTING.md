# Postman API Testing - Quick Guide

## Base URL
```
http://localhost:3000/api/users
```

---

## 1️⃣ Create Account (Register)

### Request Setup:
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/users/create-account`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body:** Select `raw` → `JSON`

### Request Body (raw JSON):
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Optional Fields (add if needed):
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe",
  "displayName": "John Doe",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-15",
  "gender": "male",
  "country": "USA",
  "city": "New York",
  "accountType": "personal"
}
```

### Success Response (201):
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "uuid-here",
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "John Doe",
      "accountType": "personal",
      "accountStatus": "active"
    }
  }
}
```

---

## 2️⃣ Login

### Request Setup:
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/users/login`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body:** Select `raw` → `JSON`

### Request Body (raw JSON):
```json
{
  "username": "john_doe",
  "password": "Password123"
}
```

**Note:** `username` me email bhi use kar sakte ho:
```json
{
  "username": "john@example.com",
  "password": "Password123"
}
```

### Success Response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "John Doe",
      "profileImageUrl": null,
      "accountType": "personal",
      "accountStatus": "active"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### ⚠️ Important:
Response se `accessToken` copy kar lo - protected APIs ke liye chahiye!

---

## 🚀 Postman Setup Steps:

### Step 1: Create Account
1. Postman open karo
2. New Request banayein
3. Method: `POST`
4. URL: `http://localhost:3000/api/users/create-account`
5. Headers me `Content-Type: application/json` add karo
6. Body tab → `raw` → `JSON` select karo
7. Upar wala JSON paste karo
8. **Send** click karo

### Step 2: Login
1. New Request banayein
2. Method: `POST`
3. URL: `http://localhost:3000/api/users/login`
4. Headers me `Content-Type: application/json` add karo
5. Body tab → `raw` → `JSON` select karo
6. Login JSON paste karo
7. **Send** click karo
8. Response se `accessToken` copy karo

---

## 📝 Quick Copy-Paste Examples:

### Create Account (Minimal):
```json
{
  "username": "test_user",
  "email": "test@example.com",
  "password": "Test1234",
  "firstName": "Test",
  "lastName": "User"
}
```

### Login:
```json
{
  "username": "test_user",
  "password": "Test1234"
}
```

---

## ✅ Testing Checklist:

- [ ] Create Account API - Success response mila?
- [ ] Login API - accessToken mila?
- [ ] Same username/email se create account - Error aaya? (should fail)

---

## 🐛 Common Errors:

### 409 - Conflict:
```json
{
  "success": false,
  "message": "Username or email already exists",
  "statusCode": 409
}
```
**Solution:** Different username/email use karo

### 400 - Validation Error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [...]
}
```
**Solution:** Required fields check karo (username, email, password, firstName, lastName)

### 401 - Unauthorized (Login):
```json
{
  "success": false,
  "message": "Invalid username or password",
  "statusCode": 401
}
```
**Solution:** Correct username/password check karo

---

**Server running ho to directly test kar sakte ho!** 🎉



