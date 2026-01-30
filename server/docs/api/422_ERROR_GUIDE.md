# 422 Unprocessable Entity Error Guide

## Overview
**422 (Unprocessable Entity)** error ka matlab hai ki server ne request successfully receive ki, lekin **validation** fail ho gayi. Ye error tab aata hai jab:

1. **Request body validation fail ho**
2. **Required fields missing ho**
3. **Data format galat ho**
4. **Joi schema validation fail ho**

---

## 422 Error Kab Aata Hai?

### 1. Validation Middleware Fail Ho
```javascript
// src/middleware/validation.ts
validateBody(schema)  // Agar schema validation fail ho
```

### 2. Joi Schema Validation Fail
```javascript
// Joi schema se validation
schema.validate(data)  // Agar validation fail ho
```

### 3. Required Fields Missing
```javascript
{
  "errors": ["Email is required"]
}
```

### 4. Invalid Data Format
```javascript
{
  "errors": ["Please provide a valid email address"]
}
```

---

## Response Format

### Standard 422 Response
```json
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    "Image URL is required",
    "Email must be a valid email"
  ]
}
```

---

## Common 422 Error Scenarios

### 1. Profile Image Upload
**Problem:** File upload ke liye `imageUrl` required validation fail

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Image URL is required"]
}
```

**Causes:**
- ❌ Field name galat: `profileImage` use karna chahiye
- ❌ Content-Type galat: `multipart/form-data` hona chahiye
- ❌ Validator abhi bhi lag raha hai (should be removed for file uploads)

**Solution:**
```javascript
// ✅ Correct: multipart/form-data with field name "profileImage"
FormData.append('profileImage', file)

// ❌ Wrong: application/json with empty body
// ❌ Wrong: Field name galat
FormData.append('image', file)  // Wrong field name
```

---

### 2. Login API
**Problem:** Required fields missing

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Username/email is required",
    "Password is required"
  ]
}
```

**Solution:**
```json
{
  "identifier": "user@example.com",  // or "username"
  "password": "Password123!"
}
```

---

### 3. Create Account
**Problem:** Validation rules fail

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Email must be a valid email",
    "Password must contain at least one uppercase letter",
    "First name must be at least 2 characters long"
  ]
}
```

**Solution:**
```json
{
  "email": "valid@email.com",
  "password": "Password123!",  // Must have uppercase, lowercase, number, special char
  "firstName": "John",  // Min 2 characters
  "lastName": "Doe"
}
```

---

### 4. Update Profile
**Problem:** Invalid data format

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Please provide a valid URL"  // websiteUrl invalid
  ]
}
```

**Solution:**
```json
{
  "websiteUrl": "https://example.com",  // Valid URL format
  "bio": "My bio"
}
```

---

## Code Locations

### Where 422 is Generated

1. **Validation Middleware** (`src/middleware/validation.ts`)
   ```typescript
   sendValidationError(res, error.errors);  // Returns 422
   ```

2. **Response Utils** (`src/utils/response.ts`)
   ```typescript
   export const sendValidationError = (
     res: Response,
     errors: string[],
     message: string = 'Validation failed'
   ): void => {
     sendError(res, message, HttpStatus.UNPROCESSABLE_ENTITY, errors);
   };
   ```

3. **Joi Validation** (`src/utils/validation.ts`)
   ```typescript
   schema.validate(data)  // Throws error with 422 status
   ```

---

## Debugging 422 Errors

### Step 1: Check Logs
```bash
# Check combined.log
cat logs/combined.log | grep 422

# Check for validation errors
cat logs/combined.log | grep "Validation failed"
```

### Step 2: Check Request Body
```json
// Logs mein dikh jayega:
{
  "body": {},
  "errors": ["Image URL is required"]
}
```

### Step 3: Verify Schema
```typescript
// Check validator schema
src/validators/usersSchemaValidators.ts
```

### Step 4: Verify Route Middleware
```typescript
// Check route configuration
src/routes/usersSchema.ts
```

---

## Fixing 422 Errors

### Issue 1: File Upload Validation Error

**Problem:**
```
PUT /api/users/profile/image
422: "Image URL is required"
```

**Root Cause:**
- Validator schema `updateProfileImageSchema` abhi bhi `imageUrl` require kar raha hai
- Lekin file upload ke liye validator remove karna chahiye

**Solution:**
```typescript
// Route mein validator remove karo (already done)
router.put(
  '/profile/image',
  authenticate,
  uploadSingleProfileImage,  // ✅ Multer middleware
  // validateBody(updateProfileImageSchema),  // ❌ Remove this
  usersSchemaController.updateProfileImage
);
```

---

### Issue 2: Empty Body Validation

**Problem:**
```
Request body: {}
422: "Field is required"
```

**Solution:**
1. Check Content-Type header
2. Verify request body is being sent
3. Check frontend code

---

### Issue 3: Invalid Format

**Problem:**
```
422: "Please provide a valid email address"
```

**Solution:**
```javascript
// ✅ Correct
email: "user@example.com"

// ❌ Wrong
email: "not-an-email"
email: "user@"
```

---

## Prevention Tips

### 1. Frontend Validation
```javascript
// Validate before sending
const isValid = schema.validate(formData);
if (isValid.error) {
  // Show validation errors before API call
}
```

### 2. Check Content-Type
```javascript
// File upload
Content-Type: multipart/form-data

// JSON request
Content-Type: application/json
```

### 3. Verify Field Names
```javascript
// ✅ Correct field names
FormData.append('profileImage', file)  // Exact field name
body: { imageUrl: "..." }  // For URL method
```

### 4. Check Required Fields
```javascript
// Ensure all required fields are present
{
  email: "...",      // Required
  password: "...",   // Required
  firstName: "..."   // Required
}
```

---

## Testing 422 Errors

### Test with Invalid Data
```bash
# Missing required field
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"password": "test"}'
# Expected: 422 - "Username/email is required"

# Invalid email format
curl -X POST http://localhost:3000/api/users/create-account \
  -H "Content-Type: application/json" \
  -d '{"email": "invalid-email", "password": "Test123!"}'
# Expected: 422 - "Please provide a valid email address"
```

---

## Error Response Structure

```typescript
{
  success: false,
  data: null,
  message: "Validation failed",  // Default message
  errors: [                       // Array of error messages
    "Field 1 error message",
    "Field 2 error message"
  ]
}
```

---

## Comparison with Other Errors

| Status | Error Type | When |
|--------|------------|------|
| **400** | Bad Request | Invalid request format, malformed JSON |
| **401** | Unauthorized | Missing/invalid authentication |
| **403** | Forbidden | Authenticated but no permission |
| **404** | Not Found | Resource doesn't exist |
| **422** | Unprocessable Entity | Validation failed |
| **429** | Too Many Requests | Rate limit exceeded |
| **500** | Internal Server Error | Server error |

---

## Quick Checklist

When you get 422 error, check:

- [ ] All required fields present?
- [ ] Field names correct? (case-sensitive)
- [ ] Data format valid? (email, URL, etc.)
- [ ] Content-Type header correct?
- [ ] File upload: Field name `profileImage`?
- [ ] File upload: Using `multipart/form-data`?
- [ ] Request body not empty?
- [ ] Validator schema matches data?

---

## Summary

**422 Unprocessable Entity** = **Validation Failed**

1. ✅ Request successfully received
2. ❌ Data validation failed
3. 📋 Check `errors` array for specific issues
4. 🔧 Fix data format and retry

**Remember:**
- Validation errors are **detailed** - check `errors` array
- Each error message tells you **exactly** what's wrong
- Fix all errors and retry request

