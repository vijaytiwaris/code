# Phase 1 - Quick Reference Guide

## 🚀 Backend Server Commands

```bash
# Development (with auto-reload)
npm run dev

# Direct run (without nodemon)
npm run dev:direct

# Build for production
npm run build

# Start production server
npm start

# Check database connection
npm run test-db
```

## 📍 All API Endpoints

### Base URL: `http://localhost:3000`

### User APIs (`/api/users`)
```
POST   /api/users/create-account    # Register
POST   /api/users/login             # Login
GET    /api/users/profile           # Get profile (Auth: ✅)
PUT    /api/users/profile           # Update profile (Auth: ✅)
PUT    /api/users/profile/image     # Update image (Auth: ✅)
```

### Auth APIs (`/api/auth`)
```
POST   /api/auth/verify-email           # Verify email
POST   /api/auth/resend-verification    # Resend verification
POST   /api/auth/forgot-password        # Forgot password
POST   /api/auth/reset-password         # Reset password
POST   /api/auth/change-password        # Change password (Auth: ✅)
POST   /api/auth/refresh-token           # Refresh token
POST   /api/auth/logout                 # Logout (Auth: ✅)
GET    /api/auth/sessions               # Get sessions (Auth: ✅)
DELETE /api/auth/sessions/:id           # Revoke session (Auth: ✅)
```

### Admin APIs (`/api/admin`) - Auth: ✅, Role: Admin
```
GET    /api/admin/users                 # List users
GET    /api/admin/users/:id             # Get user
PUT    /api/admin/users/:id/status      # Update status
PUT    /api/admin/users/:id/role        # Update role
GET    /api/admin/users/:id/activity    # Get activity logs
```

### Health Check
```
GET    /health                          # Health check
GET    /health/ready                    # Readiness probe
```

## 🎯 React Setup - Quick Steps

### 1. Install Dependencies
```bash
npm install axios react-router-dom
```

### 2. Create `.env` file
```env
REACT_APP_API_URL=http://localhost:3000
```

### 3. Create `src/api/axios.ts`
- Copy from `PHASE1_REACT_INTEGRATION_GUIDE.md`
- Setup interceptors for token management

### 4. Create API Files
- `src/api/auth.ts` - Authentication APIs
- `src/api/users.ts` - User APIs
- `src/api/admin.ts` - Admin APIs

### 5. Create Auth Context
- `src/context/AuthContext.tsx`

### 6. Create Pages
- `src/pages/Login.tsx`
- `src/pages/Register.tsx`
- `src/pages/Profile.tsx`

## 💻 Cursor Editor - Top 10 Commands

1. **Create axios config:**
   ```
   @cursor Create axios configuration with token interceptors at src/api/axios.ts
   ```

2. **Create auth APIs:**
   ```
   @cursor Create authentication API functions at src/api/auth.ts with login, register, logout, refreshToken
   ```

3. **Create auth context:**
   ```
   @cursor Create React AuthContext with login, logout, and token refresh at src/context/AuthContext.tsx
   ```

4. **Create login page:**
   ```
   @cursor Create login page with form and API integration at src/pages/Login.tsx
   ```

5. **Create protected route:**
   ```
   @cursor Create ProtectedRoute component that redirects unauthenticated users at src/components/ProtectedRoute.tsx
   ```

6. **Setup router:**
   ```
   @cursor Setup React Router with routes for login, register, profile, dashboard in App.tsx
   ```

7. **Create profile page:**
   ```
   @cursor Create profile page with get and update functionality at src/pages/Profile.tsx
   ```

8. **Create register page:**
   ```
   @cursor Create register page with form validation at src/pages/Register.tsx
   ```

9. **Create API hook:**
   ```
   @cursor Create useApi hook for API calls with loading/error states at src/hooks/useApi.ts
   ```

10. **Create admin dashboard:**
    ```
    @cursor Create admin dashboard with user listing and management at src/pages/admin/Dashboard.tsx
    ```

## 🔑 Authentication Flow

1. **User Logs In:**
   - POST `/api/users/login`
   - Receive `accessToken` and `refreshToken`
   - Store in `localStorage`

2. **Making Authenticated Requests:**
   - Axios interceptor adds `Authorization: Bearer TOKEN`
   - If 401, automatically refresh token

3. **Token Refresh:**
   - POST `/api/auth/refresh-token`
   - Get new `accessToken`
   - Retry original request

4. **Logout:**
   - POST `/api/auth/logout`
   - Remove tokens from `localStorage`

## 📝 Request/Response Format

### Standard Response Structure
```typescript
{
  success: boolean;
  data: any;
  message: string;
  errors?: string[];
}
```

### Error Response
```typescript
{
  success: false;
  data: null;
  message: "Error message";
  errors?: ["Field 1 error", "Field 2 error"];
}
```

### Success Response
```typescript
{
  success: true;
  data: {
    user: {...},
    accessToken: "jwt_token",
    refreshToken: "refresh_token"
  };
  message: "Success message";
}
```

## 🧪 Test API Endpoints

### Using cURL
```bash
# Login
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"user@example.com","password":"password123"}'

# Get Profile
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman
1. Import collection from `docs/api/`
2. Set base URL: `http://localhost:3000`
3. Login first, save token to environment
4. Use token in `Authorization` header

## ⚠️ Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| CORS Error | Add frontend URL to backend CORS config |
| 401 Unauthorized | Check token in header, verify token format |
| Network Error | Verify backend is running on port 3000 |
| Token Expired | Token refresh should auto-handle |
| TypeScript Errors | Install types: `@types/react`, `@types/react-dom` |

## 📦 Essential React Packages

```bash
npm install axios
npm install react-router-dom
npm install @types/react-router-dom  # For TypeScript
```

## 🔗 Important Links

- **Full Integration Guide:** `docs/master/PHASE1_REACT_INTEGRATION_GUIDE.md`
- **API Documentation:** `docs/api/USERS_SCHEMA_API.md`
- **Auth APIs:** `docs/api/COMPLETE_AUTH_APIS.md`
- **Admin APIs:** `docs/api/ADMIN_APIS.md`
- **Project Status:** `docs/PROJECT_STATUS_SUMMARY.md`

## ✅ Quick Checklist

```
Backend:
☐ Server running (npm run dev)
☐ Database connected
☐ CORS configured
☐ Environment variables set

Frontend:
☐ React app created
☐ Axios installed
☐ API config created
☐ Auth context created
☐ Login page working
☐ Token stored in localStorage
☐ Protected routes working
```

---

**Last Updated:** [Current Date]  
**Quick Reference v1.0.0**


