# API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "confirmPassword": "Password123!"
}
```

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### Logout
```http
POST /auth/logout
Authorization: Bearer your-access-token
```

## Users

### Get User Profile
```http
GET /users/profile
Authorization: Bearer your-access-token
```

### Update User Profile
```http
PUT /users/profile
Authorization: Bearer your-access-token
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

### Get All Users (Admin)
```http
GET /users?page=1&limit=10&search=john&role=user
Authorization: Bearer your-access-token
```

### Get User by ID
```http
GET /users/:id
Authorization: Bearer your-access-token
```

### Update User (Admin)
```http
PUT /users/:id
Authorization: Bearer your-access-token
Content-Type: application/json

{
  "role": "moderator",
  "isActive": true
}
```

### Delete User (Admin)
```http
DELETE /users/:id
Authorization: Bearer your-access-token
```

## Health Check

### Get Health Status
```http
GET /health
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      // User objects
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Password Reset**: 3 requests per hour

## WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Chat Events
```javascript
// Join room
socket.emit('join:room', 'room-id');

// Send message
socket.emit('message:send', {
  roomId: 'room-id',
  message: 'Hello world!',
  type: 'text'
});

// Typing indicator
socket.emit('typing:start', { roomId: 'room-id' });
socket.emit('typing:stop', { roomId: 'room-id' });
```

### Notification Events
```javascript
// Subscribe to notifications
socket.emit('subscribe:notifications', ['system', 'user']);

// Mark notification as read
socket.emit('notification:read', 'notification-id');

// Mark all notifications as read
socket.emit('notifications:read-all');
```

## Environment Variables

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/node-express-proto
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Server
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

