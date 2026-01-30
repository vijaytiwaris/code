# Admin APIs Documentation

## Base URL
```
http://localhost:3000/api/admin
```

**Note:** All admin routes require:
1. Authentication (Bearer token)
2. Admin role (account_type = 'business' or 'enterprise')

---

## 🔐 Authentication

All endpoints require:
```
Authorization: Bearer <access_token>
```

Admin Access: User must have `account_type` = 'business' or 'enterprise'

---

## 📋 Endpoints

### 1. List All Users
**GET** `/users`

Get paginated list of all users with filters.

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page
- `search` (optional) - Search in username, email, first_name, last_name
- `status` (optional) - Filter by account_status (active, suspended, deleted, pending)
- `role` (optional) - Filter by account_type (personal, business, enterprise)

**Example:**
```
GET /api/admin/users?page=1&limit=10&search=john&status=active
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "data": [
      {
        "id": "uuid",
        "username": "john_doe",
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "displayName": "John Doe",
        "accountType": "personal",
        "accountStatus": "active",
        "emailVerified": true,
        "phoneVerified": false,
        "profileImageUrl": null,
        "accountCreatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

---

### 2. Get User by ID
**GET** `/users/:id`

Get detailed information about a specific user.

**URL Parameters:**
- `id` - User UUID

**Success Response (200):**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "John Doe",
      "phone": "+1234567890",
      "accountType": "personal",
      "accountStatus": "active",
      "emailVerified": true,
      "phoneVerified": false,
      "profileImageUrl": "https://example.com/image.jpg",
      "bio": "Software developer",
      "websiteUrl": "https://johndoe.com",
      "accountCreatedAt": "2024-01-01T00:00:00.000Z",
      "lastLogin": {
        "loginAt": "2024-01-15T10:00:00.000Z",
        "ipAddress": "192.168.1.1",
        "deviceType": "desktop",
        "userAgent": "Mozilla/5.0..."
      }
    }
  }
}
```

---

### 3. Update User Status
**PUT** `/users/:id/status`

Update user account status (active, suspended, deleted, pending).

**URL Parameters:**
- `id` - User UUID

**Request Body:**
```json
{
  "status": "suspended",
  "reason": "Violation of terms of service"
}
```

**Status Values:**
- `active` - User can login and use the system
- `suspended` - User temporarily suspended
- `deleted` - User account deleted (soft delete)
- `pending` - User account pending activation

**Success Response (200):**
```json
{
  "success": true,
  "message": "User status updated to suspended",
  "data": {
    "user": {
      "id": "uuid",
      "accountStatus": "suspended",
      ...
    }
  }
}
```

---

### 4. Update User Role
**PUT** `/users/:id/role`

Update user account type/role.

**URL Parameters:**
- `id` - User UUID

**Request Body:**
```json
{
  "role": "business"
}
```

**Role Values:**
- `personal` - Personal account
- `business` - Business account (admin access)
- `enterprise` - Enterprise account (admin access)

**Success Response (200):**
```json
{
  "success": true,
  "message": "User role updated to business",
  "data": {
    "user": {
      "id": "uuid",
      "accountType": "business",
      ...
    }
  }
}
```

---

### 5. Get User Activity Logs
**GET** `/users/:id/activity`

Get paginated activity logs for a specific user.

**URL Parameters:**
- `id` - User UUID

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 20) - Items per page

**Example:**
```
GET /api/admin/users/{uuid}/activity?page=1&limit=20
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Activity logs retrieved successfully",
  "data": {
    "data": [
      {
        "id": "uuid",
        "loginAt": "2024-01-15T10:00:00.000Z",
        "logoutAt": "2024-01-15T18:00:00.000Z",
        "ipAddress": "192.168.1.1",
        "userAgent": "Mozilla/5.0...",
        "deviceType": "desktop",
        "browser": "Chrome",
        "operatingSystem": "Windows 10",
        "locationCountry": "USA",
        "locationCity": "New York",
        "loginStatus": "success",
        "loginMethod": "password",
        "durationMinutes": 480,
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

## ⚠️ Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token is required"
}
```

### 403 Forbidden (Not Admin)
```json
{
  "success": false,
  "message": "Admin access required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

### 400 Bad Request (Validation Error)
```json
{
  "success": false,
  "message": "Status is required",
  "errors": [...]
}
```

---

## 🧪 Testing Examples

### Make User Admin (For Testing)
```sql
-- Update user account_type to 'business' for admin access
UPDATE users.users_account_info 
SET account_type = 'business' 
WHERE user_id = '<user-id>';
```

### List Users
```bash
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json"
```

### Suspend User
```bash
curl -X PUT http://localhost:3000/api/admin/users/{userId}/status \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "suspended",
    "reason": "Violation of terms"
  }'
```

---

**All admin APIs ready!** 🎉

