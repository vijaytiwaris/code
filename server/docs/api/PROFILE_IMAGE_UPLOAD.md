# Profile Image Upload API Guide

## Overview
The profile image upload API supports two methods:
1. **File Upload** (multipart/form-data) - Upload image file directly
2. **Image URL** (application/json) - Provide external image URL

---

## Endpoint

**PUT** `/api/users/profile/image`

**Authentication:** Required (Bearer Token)

---

## Method 1: File Upload (Recommended)

### Request Headers
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

### Request Body (Form Data)
- **Field Name:** `profileImage` (Important: Use this exact field name)
- **Type:** File (Image)
- **Allowed Types:** JPEG, JPG, PNG, GIF, WEBP
- **Max Size:** 10MB

### Example using cURL
```bash
curl -X PUT http://localhost:3000/api/users/profile/image \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "profileImage=@/path/to/your/image.jpg"
```

### Example using JavaScript (Fetch API)
```javascript
const formData = new FormData();
formData.append('profileImage', fileInput.files[0]);

const response = await fetch('http://localhost:3000/api/users/profile/image', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${accessToken}`
  },
  body: formData
});

const data = await response.json();
console.log(data);
```

### Example using Axios
```javascript
const formData = new FormData();
formData.append('profileImage', file);

const response = await axios.put(
  'http://localhost:3000/api/users/profile/image',
  formData,
  {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'multipart/form-data'
    }
  }
);
```

### Example using React
```jsx
const handleImageUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('profileImage', file);

  try {
    const response = await fetch('http://localhost:3000/api/users/profile/image', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    if (data.success) {
      console.log('Image uploaded:', data.data.user.profileImageUrl);
    }
  } catch (error) {
    console.error('Upload error:', error);
  }
};

// In JSX
<input type="file" accept="image/*" onChange={handleImageUpload} />
```

---

## Method 2: Image URL

### Request Headers
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Request Body
```json
{
  "imageUrl": "https://example.com/profile-image.jpg"
}
```

### Example using cURL
```bash
curl -X PUT http://localhost:3000/api/users/profile/image \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "https://example.com/image.jpg"}'
```

### Example using JavaScript
```javascript
const response = await fetch('http://localhost:3000/api/users/profile/image', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    imageUrl: 'https://example.com/profile.jpg'
  })
});
```

---

## Success Response (200 OK)

```json
{
  "success": true,
  "message": "Profile image updated successfully",
  "data": {
    "user": {
      "id": "user-uuid",
      "profileImageUrl": "/images/profile/image-1234567890.jpg"
    }
  }
}
```

**Note:** The uploaded file will be accessible at:
```
http://localhost:3000/images/profile/{filename}
```

---

## Error Responses

### 400 Bad Request - Missing File/URL
```json
{
  "success": false,
  "message": "Either image file or imageUrl is required. For file upload, use multipart/form-data with field name \"profileImage\". For URL, use application/json with \"imageUrl\" field."
}
```

### 400 Bad Request - Invalid File Type
```json
{
  "success": false,
  "message": "Invalid file type. Only image/jpeg, image/jpg, image/png, image/gif, image/webp are allowed."
}
```

### 400 Bad Request - File Too Large
```json
{
  "success": false,
  "message": "File size too large. Maximum size is 10MB"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "User not authenticated"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

---

## Important Notes

1. **Field Name:** When uploading files, use the exact field name `profileImage` (case-sensitive)

2. **File Location:** Uploaded files are saved to `images/profile/` directory

3. **File Naming:** Files are automatically renamed with unique identifiers:
   - Format: `{originalname}-{timestamp}-{random}.{ext}`
   - Example: `myphoto-1699123456789-123456789.jpg`

4. **Static Files:** Images are served statically at `/images/profile/{filename}`

5. **File Validation:**
   - Only images are allowed (JPEG, PNG, GIF, WEBP)
   - Maximum file size: 10MB (configurable via `MAX_FILE_SIZE` env var)

6. **Content-Type:** 
   - For file upload: `multipart/form-data`
   - For URL: `application/json`

---

## Testing in Postman

### File Upload:
1. Method: PUT
2. URL: `http://localhost:3000/api/users/profile/image`
3. Headers:
   - `Authorization: Bearer {token}`
4. Body:
   - Select: `form-data`
   - Add field:
     - Key: `profileImage` (type: File)
     - Value: Select your image file
5. Send

### URL Method:
1. Method: PUT
2. URL: `http://localhost:3000/api/users/profile/image`
3. Headers:
   - `Authorization: Bearer {token}`
   - `Content-Type: application/json`
4. Body:
   - Select: `raw` → `JSON`
   - Content:
   ```json
   {
     "imageUrl": "https://example.com/image.jpg"
   }
   ```
5. Send

---

## Troubleshooting

### Issue: "Image URL is required" error
**Solution:** Make sure:
- Field name is exactly `profileImage` (for file upload)
- Content-Type is `multipart/form-data` (for file upload)
- File is actually selected/attached

### Issue: File not uploading
**Check:**
1. File size is under 10MB
2. File type is allowed (JPEG, PNG, GIF, WEBP)
3. Field name is `profileImage`
4. Authorization token is valid

### Issue: Image not displaying
**Check:**
1. File was uploaded successfully
2. Image URL is correct: `/images/profile/{filename}`
3. Static file serving is working
4. File exists in `images/profile/` directory

---

## File Storage Structure

```
project-root/
└── images/
    └── profile/
        ├── .gitkeep
        ├── image-1234567890-987654321.jpg
        └── photo-1234567891-123456789.png
```

---

## Environment Variables

```env
# File Upload Configuration
MAX_FILE_SIZE=10485760  # 10MB in bytes
UPLOAD_PATH=uploads/    # Not used currently (hardcoded to images/profile)
```

