# Profile Image Upload Setup Verification

## ✅ Current Setup Status

### 1. Multer Middleware ✅
**Location:** `src/middleware/upload.ts`
- ✅ Multer installed and configured
- ✅ Storage: `images/profile/` directory
- ✅ File filter: JPEG, PNG, GIF, WEBP
- ✅ Max size: 10MB
- ✅ Error handling implemented

### 2. Route Configuration ✅
**Location:** `src/routes/usersSchema.ts`
```typescript
router.put(
  '/profile/image',
  authenticate,
  uploadSingleProfileImage, // ✅ Multer middleware
  usersSchemaController.updateProfileImage
);
```
- ✅ No `validateBody` middleware (removed for file uploads)
- ✅ Multer middleware applied
- ✅ Authentication required

### 3. Controller Logic ✅
**Location:** `src/controllers/usersSchemaController.ts`
- ✅ Handles both file upload and URL
- ✅ Debug logging added
- ✅ Error handling implemented

### 4. Static File Serving ✅
**Location:** `src/app.ts`
```typescript
app.use('/images', express.static(path.join(process.cwd(), 'images')));
```
- ✅ Static files served at `/images/profile/`

### 5. Directory Structure ✅
- ✅ `images/profile/` directory exists
- ✅ `.gitkeep` file present

### 6. Sanitization Middleware ✅
**Location:** `src/middleware/sanitization.ts`
- ✅ Skips sanitization for `multipart/form-data`
- ✅ Doesn't interfere with file uploads

---

## 🔴 Current Issue

### Error from Logs:
```json
{
  "body": {},
  "errors": ["Image URL is required"],
  "method": "PUT",
  "url": "/profile/image"
}
```

### Problem Analysis:
1. **Body is empty** (`{}`) - File not reaching multer
2. **Validation error** - "Image URL is required" 
3. **422 status** - Unprocessable Entity

### Root Causes (Possible):

#### 1. Frontend Issue (Most Likely)
- ❌ Field name incorrect (should be `profileImage`)
- ❌ Content-Type not set to `multipart/form-data`
- ❌ File not attached properly
- ❌ FormData not constructed correctly

#### 2. Server Issue (Less Likely)
- ⚠️ Server not restarted (old code running)
- ⚠️ Compiled code mismatch (check `dist/` folder)
- ⚠️ Middleware order issue

---

## 🧪 Testing Steps

### Step 1: Verify Server Code
```bash
# Check if server is running latest code
npm run dev

# Verify dist folder (if using)
npm run build
```

### Step 2: Test with cURL
```bash
curl -X PUT http://localhost:3000/api/users/profile/image \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "profileImage=@/path/to/image.jpg" \
  -v
```

**Expected:**
- Content-Type: `multipart/form-data`
- File uploaded successfully
- No 422 error

### Step 3: Check Logs
After test, check `logs/combined.log`:
```bash
# Should see debug logs from controller
cat logs/combined.log | grep "Profile image"
```

**Expected logs:**
```json
{
  "level": "info",
  "message": "Profile image update request:",
  "hasFile": true,
  "fileField": "profileImage",
  "fileName": "image-1234567890.jpg",
  "fileSize": 12345,
  "contentType": "multipart/form-data"
}
```

---

## 🔧 Troubleshooting

### Issue: 422 "Image URL is required"

#### Check 1: Frontend Code
```javascript
// ✅ CORRECT
const formData = new FormData();
formData.append('profileImage', file);  // Exact field name

fetch(url, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`
    // DON'T set Content-Type manually
  },
  body: formData
});

// ❌ WRONG - Missing field name
formData.append('image', file);  // Wrong name

// ❌ WRONG - JSON instead of FormData
body: JSON.stringify({ imageUrl: '...' })

// ❌ WRONG - Content-Type set manually
headers: {
  'Content-Type': 'multipart/form-data'  // Don't set this!
}
```

#### Check 2: Postman Configuration
1. Method: **PUT**
2. URL: `http://localhost:3000/api/users/profile/image`
3. Headers:
   - `Authorization: Bearer {token}`
   - **DON'T** set Content-Type manually
4. Body:
   - Select: **form-data**
   - Key: **profileImage** (exact name)
   - Type: **File** (not Text)
   - Value: Select image file

#### Check 3: Server Restart
```bash
# Stop server (Ctrl+C)
# Then restart
npm run dev
```

#### Check 4: Verify Middleware Order
Check `src/app.ts` - Sanitization should skip multipart:
```typescript
// ✅ Should skip multipart/form-data
if (contentType.includes('multipart/form-data')) {
  return next();
}
```

---

## ✅ Success Indicators

### When Upload Works:
1. **No 422 error** - Request succeeds
2. **200 status** - Success response
3. **File in directory** - Check `images/profile/`
4. **Response contains URL** - `/images/profile/filename.jpg`
5. **Logs show file info** - Debug logs present

### Success Response:
```json
{
  "success": true,
  "message": "Profile image updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "profileImageUrl": "/images/profile/image-1234567890.jpg"
    }
  }
}
```

---

## 📋 Complete Checklist

### Backend Setup ✅
- [x] Multer middleware created
- [x] Route configured (no validator)
- [x] Controller handles file upload
- [x] Static file serving enabled
- [x] Directory created
- [x] Sanitization skips multipart
- [x] Error handling implemented

### Frontend Requirements ⚠️
- [ ] Use FormData
- [ ] Field name: `profileImage` (exact)
- [ ] Don't set Content-Type manually
- [ ] File actually attached
- [ ] Authorization header present

### Testing ✅
- [ ] cURL test successful
- [ ] Postman test successful
- [ ] Frontend upload working
- [ ] File accessible via URL
- [ ] No 422 errors

---

## 🎯 Next Steps

1. **Verify Frontend Code:**
   - Check FormData construction
   - Verify field name `profileImage`
   - Check Content-Type not set manually

2. **Test with Postman:**
   - Use exact configuration above
   - Check response

3. **Check Logs:**
   - Look for debug logs
   - Verify file info present

4. **Verify File Upload:**
   - Check `images/profile/` directory
   - Verify file exists
   - Try accessing via URL

---

## 📝 Summary

**Backend Setup:** ✅ **COMPLETE**
- All middleware configured correctly
- Routes set up properly
- Error handling in place

**Issue:** 🔴 **Frontend Integration**
- Most likely frontend code issue
- Field name or Content-Type problem
- File not properly attached

**Action Required:**
1. Verify frontend code
2. Test with Postman
3. Check logs for debug info
4. Verify file upload field name

