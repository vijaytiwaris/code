# Phase 1 - React Integration Master Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Available APIs](#available-apis)
3. [React Project Setup](#react-project-setup)
4. [API Configuration](#api-configuration)
5. [Authentication Flow](#authentication-flow)
6. [API Integration Examples](#api-integration-examples)
7. [Cursor Editor Commands](#cursor-editor-commands)
8. [Testing APIs](#testing-apis)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 Project Overview

### Phase 1 Completion Status: ✅ 100%

**Backend Stack:**
- Node.js + Express.js
- TypeScript
- PostgreSQL (Raw Queries + Model Layer)
- JWT Authentication (Access + Refresh Tokens)
- Redis (Optional - for caching/rate limiting)
- Email Service (Nodemailer)

**Features Implemented:**
- ✅ Complete Authentication System
- ✅ User Management APIs
- ✅ Admin Panel APIs
- ✅ Security Features (XSS, CSRF, Rate Limiting)
- ✅ Error Handling (Custom Error Classes)
- ✅ Input Validation (Joi)
- ✅ Logging System

---

## 🔌 Available APIs

### Base URLs
```
Development: http://localhost:3000
Production: [Your Production URL]
```

### API Endpoints Summary

#### 1. **User Management APIs** (`/api/users`)
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/users/create-account` | ❌ | Create new user account |
| POST | `/api/users/login` | ❌ | User login |
| GET | `/api/users/profile` | ✅ | Get user profile |
| PUT | `/api/users/profile` | ✅ | Update profile |
| PUT | `/api/users/profile/image` | ✅ | Update profile image |

#### 2. **Complete Auth APIs** (`/api/auth`)
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/auth/verify-email` | ❌ | Verify email address |
| POST | `/api/auth/resend-verification` | ❌ | Resend verification email |
| POST | `/api/auth/forgot-password` | ❌ | Request password reset |
| POST | `/api/auth/reset-password` | ❌ | Reset password with token |
| POST | `/api/auth/change-password` | ✅ | Change password (logged in) |
| POST | `/api/auth/refresh-token` | ❌ | Refresh access token |
| POST | `/api/auth/logout` | ✅ | Logout user |
| GET | `/api/auth/sessions` | ✅ | Get user sessions |
| DELETE | `/api/auth/sessions/:sessionId` | ✅ | Revoke session |

#### 3. **Admin APIs** (`/api/admin`)
| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | `/api/admin/users` | ✅ | Admin | List all users (paginated) |
| GET | `/api/admin/users/:id` | ✅ | Admin | Get user by ID |
| PUT | `/api/admin/users/:id/status` | ✅ | Admin | Update user status |
| PUT | `/api/admin/users/:id/role` | ✅ | Admin | Update user role |
| GET | `/api/admin/users/:id/activity` | ✅ | Admin | Get user activity logs |

#### 4. **Health Check** (`/health`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| GET | `/health/ready` | Readiness probe |

---

## ⚛️ React Project Setup

### Step 1: Create React Project (if not exists)

```bash
# Using Vite (Recommended)
npx create-react-app my-app
# OR
npm create vite@latest my-app -- --template react-ts

cd my-app
npm install
```

### Step 2: Install Required Packages

```bash
npm install axios
npm install react-router-dom
npm install @types/react-router-dom  # If using TypeScript
```

### Step 3: Project Structure

```
my-react-app/
├── src/
│   ├── api/
│   │   ├── axios.ts          # Axios configuration
│   │   ├── auth.ts           # Auth API calls
│   │   ├── users.ts          # User API calls
│   │   └── admin.ts          # Admin API calls
│   ├── context/
│   │   └── AuthContext.tsx   # Auth context/provider
│   ├── components/
│   │   ├── auth/
│   │   ├── users/
│   │   └── admin/
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Profile.tsx
│   │   └── Dashboard.tsx
│   ├── hooks/
│   │   └── useAuth.ts        # Custom auth hook
│   ├── utils/
│   │   └── storage.ts        # LocalStorage helpers
│   └── App.tsx
```

---

## ⚙️ API Configuration

### Create `src/api/axios.ts`

```typescript
import axios from 'axios';

// Base URL - Change this to your backend URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor - Add token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Call refresh token API
        const response = await axios.post(`${API_BASE_URL}/api/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;

        // Update tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        // Update authorization header
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### Create `.env` file in React project root

```env
REACT_APP_API_URL=http://localhost:3000
```

---

## 🔐 Authentication Flow

### Create `src/api/auth.ts`

```typescript
import api from './axios';

export interface LoginCredentials {
  identifier: string; // username or email
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: any;
    accessToken: string;
    refreshToken: string;
  };
  message: string;
}

// Login
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/api/users/login', credentials);
  return response.data;
};

// Register
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/api/users/create-account', data);
  return response.data;
};

// Verify Email
export const verifyEmail = async (token: string): Promise<any> => {
  const response = await api.post('/api/auth/verify-email', { token });
  return response.data;
};

// Resend Verification
export const resendVerification = async (email: string): Promise<any> => {
  const response = await api.post('/api/auth/resend-verification', { email });
  return response.data;
};

// Forgot Password
export const forgotPassword = async (email: string): Promise<any> => {
  const response = await api.post('/api/auth/forgot-password', { email });
  return response.data;
};

// Reset Password
export const resetPassword = async (token: string, password: string): Promise<any> => {
  const response = await api.post('/api/auth/reset-password', { token, password });
  return response.data;
};

// Change Password (Protected)
export const changePassword = async (
  currentPassword: string,
  newPassword: string
): Promise<any> => {
  const response = await api.post('/api/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return response.data;
};

// Refresh Token
export const refreshToken = async (refreshToken: string): Promise<any> => {
  const response = await api.post('/api/auth/refresh-token', { refreshToken });
  return response.data;
};

// Logout (Protected)
export const logout = async (refreshToken: string): Promise<any> => {
  const response = await api.post('/api/auth/logout', { refreshToken });
  return response.data;
};

// Get Sessions (Protected)
export const getSessions = async (): Promise<any> => {
  const response = await api.get('/api/auth/sessions');
  return response.data;
};

// Revoke Session (Protected)
export const revokeSession = async (sessionId: string): Promise<any> => {
  const response = await api.delete(`/api/auth/sessions/${sessionId}`);
  return response.data;
};
```

---

## 📝 API Integration Examples

### Create `src/api/users.ts`

```typescript
import api from './axios';

// Get Profile
export const getProfile = async () => {
  const response = await api.get('/api/users/profile');
  return response.data;
};

// Update Profile
export const updateProfile = async (data: {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
}) => {
  const response = await api.put('/api/users/profile', data);
  return response.data;
};

// Update Profile Image
export const updateProfileImage = async (imageUrl: string) => {
  const response = await api.put('/api/users/profile/image', { imageUrl });
  return response.data;
};
```

### Create `src/api/admin.ts`

```typescript
import api from './axios';

// List Users (Admin)
export const listUsers = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  role?: string;
}) => {
  const response = await api.get('/api/admin/users', { params });
  return response.data;
};

// Get User by ID (Admin)
export const getUserById = async (id: string) => {
  const response = await api.get(`/api/admin/users/${id}`);
  return response.data;
};

// Update User Status (Admin)
export const updateUserStatus = async (id: string, status: string, reason?: string) => {
  const response = await api.put(`/api/admin/users/${id}/status`, { status, reason });
  return response.data;
};

// Update User Role (Admin)
export const updateUserRole = async (id: string, role: string) => {
  const response = await api.put(`/api/admin/users/${id}/role`, { role });
  return response.data;
};

// Get User Activity (Admin)
export const getUserActivity = async (id: string, params?: { page?: number; limit?: number }) => {
  const response = await api.get(`/api/admin/users/${id}/activity`, { params });
  return response.data;
};
```

---

## 🎨 React Component Examples

### Login Component (`src/pages/Login.tsx`)

```typescript
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';

const Login: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login({ identifier, password });
      
      if (response.success) {
        // Save tokens
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        
        // Redirect to dashboard
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username or Email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default Login;
```

### Profile Component (`src/pages/Profile.tsx`)

```typescript
import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile } from '../api/users';

const Profile: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    displayName: '',
    phone: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await getProfile();
      if (response.success) {
        setUser(response.data);
        setFormData({
          firstName: response.data.accountInfo.firstName || '',
          lastName: response.data.accountInfo.lastName || '',
          displayName: response.data.accountInfo.displayName || '',
          phone: response.data.accountInfo.phone || '',
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await updateProfile(formData);
      if (response.success) {
        setUser(response.data);
        setEditing(false);
        alert('Profile updated successfully!');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Profile</h2>
      {editing ? (
        <div>
          <input
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            placeholder="First Name"
          />
          <input
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            placeholder="Last Name"
          />
          <button onClick={handleUpdate}>Save</button>
          <button onClick={() => setEditing(false)}>Cancel</button>
        </div>
      ) : (
        <div>
          <p>Name: {user?.accountInfo?.firstName} {user?.accountInfo?.lastName}</p>
          <p>Email: {user?.credentials?.email}</p>
          <button onClick={() => setEditing(true)}>Edit</button>
        </div>
      )}
    </div>
  );
};

export default Profile;
```

---

## 🖥️ Cursor Editor Commands

### Essential Commands for React Integration

#### 1. **Create API Configuration File**
```
@cursor Create axios configuration file at src/api/axios.ts with base URL, request/response interceptors for token management
```

#### 2. **Create Auth API File**
```
@cursor Create authentication API functions file at src/api/auth.ts with login, register, logout, refreshToken, verifyEmail, forgotPassword, resetPassword functions
```

#### 3. **Create Auth Context**
```
@cursor Create React AuthContext at src/context/AuthContext.tsx with user state, login, logout, and token refresh logic
```

#### 4. **Create Login Page**
```
@cursor Create login page component at src/pages/Login.tsx with form, error handling, and redirect to dashboard on success
```

#### 5. **Create Register Page**
```
@cursor Create register page component at src/pages/Register.tsx with form validation and API integration
```

#### 6. **Create Profile Page**
```
@cursor Create profile page component at src/pages/Profile.tsx with get profile, update profile functionality
```

#### 7. **Create Protected Route Component**
```
@cursor Create ProtectedRoute component at src/components/ProtectedRoute.tsx that redirects to login if user is not authenticated
```

#### 8. **Setup React Router**
```
@cursor Setup React Router in App.tsx with routes for /login, /register, /profile, /dashboard and protected route wrapper
```

### Advanced Commands

#### 9. **Create Admin Dashboard**
```
@cursor Create admin dashboard page at src/pages/admin/Dashboard.tsx with user listing, status update, role management using admin APIs
```

#### 10. **Create API Hook**
```
@cursor Create custom React hook useApi at src/hooks/useApi.ts for making API calls with loading and error states
```

#### 11. **Create Toast Notification**
```
@cursor Create toast notification component at src/components/Toast.tsx for showing success/error messages
```

---

## 🧪 Testing APIs

### Using cURL

```bash
# Login
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"testuser","password":"password123"}'

# Get Profile (with token)
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Using Postman

1. **Import Collection:**
   - Create new collection
   - Add requests for each endpoint
   - Set base URL: `http://localhost:3000`

2. **Setup Environment:**
   - Create environment variable `base_url` = `http://localhost:3000`
   - Create variable `accessToken` and set it from login response
   - Add `Authorization` header: `Bearer {{accessToken}}`

3. **Test Flow:**
   ```
   1. POST /api/users/create-account
   2. POST /api/users/login (save token)
   3. GET /api/users/profile (use token)
   4. PUT /api/users/profile (use token)
   ```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. **CORS Error**
**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
- Check backend CORS configuration in `src/middleware/cors.ts`
- Ensure frontend URL is whitelisted
- Development: Add `http://localhost:3001` (or your React port) to allowed origins

#### 2. **401 Unauthorized**
**Error:** `Unauthorized` even with token

**Solution:**
- Check token format: Should be `Bearer TOKEN`
- Verify token is not expired
- Check localStorage: `localStorage.getItem('accessToken')`
- Token should be added in axios interceptor

#### 3. **Network Error**
**Error:** `Network Error` or `ERR_CONNECTION_REFUSED`

**Solution:**
- Verify backend server is running: `npm run dev`
- Check backend URL in `.env`: `REACT_APP_API_URL`
- Test backend health: `curl http://localhost:3000/health`

#### 4. **Token Refresh Loop**
**Error:** Infinite refresh token calls

**Solution:**
- Check `_retry` flag in axios interceptor
- Verify refresh token endpoint is correct
- Ensure refresh token is valid

#### 5. **TypeScript Errors**
**Error:** Type errors in React components

**Solution:**
- Install types: `npm install --save-dev @types/node @types/react @types/react-dom`
- Create type definitions for API responses
- Use `any` temporarily for quick testing

---

## 📚 Additional Resources

### Documentation Files
- **API Details:** `docs/api/USERS_SCHEMA_API.md`
- **Auth APIs:** `docs/api/COMPLETE_AUTH_APIS.md`
- **Admin APIs:** `docs/api/ADMIN_APIS.md`
- **Testing Guide:** `docs/api/QUICK_TESTING_GUIDE.md`

### Backend Setup
- **Database:** `docs/setup/DATABASE_SETUP_README.md`
- **Environment:** `env.example`
- **Project Status:** `docs/PROJECT_STATUS_SUMMARY.md`

---

## ✅ Quick Start Checklist

- [ ] React project created
- [ ] Axios installed and configured
- [ ] API base URL set in `.env`
- [ ] Axios instance created with interceptors
- [ ] Auth API functions created
- [ ] User API functions created
- [ ] AuthContext created and implemented
- [ ] Login page created and tested
- [ ] Register page created and tested
- [ ] Profile page created and tested
- [ ] Protected routes implemented
- [ ] Token refresh working
- [ ] Error handling implemented
- [ ] CORS configured on backend

---

## 🚀 Next Steps (Phase 2)

1. File Upload (Profile Images)
2. Real-time Features (WebSockets)
3. Notifications System
4. Advanced Admin Features
5. Analytics Dashboard
6. Email Templates Customization

---

**Last Updated:** [Current Date]  
**Version:** 1.0.0  
**Status:** ✅ Phase 1 Complete


