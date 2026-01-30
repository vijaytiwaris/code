# Users Schema API Documentation

Complete guide for API testing and frontend integration.

## Base URL
```
http://localhost:3000/api/users
```

---

## 📋 Table of Contents
1. [Authentication](#authentication)
2. [API Endpoints](#api-endpoints)
3. [API Testing](#api-testing)
4. [Frontend Integration](#frontend-integration)
5. [Error Handling](#error-handling)
6. [Examples](#examples)

---

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Token is received after successful login.

---

## 📡 API Endpoints

### 1. Create Account
**POST** `/create-account`

Create a new user account with credentials and account info.

#### Request Body:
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
  "address": "123 Main St",
  "accountType": "personal"
}
```

#### Required Fields:
- `username` (string, 3-100 chars, alphanumeric)
- `email` (string, valid email)
- `password` (string, min 8 chars, must contain uppercase, lowercase, number)
- `firstName` (string, 1-100 chars)
- `lastName` (string, 1-100 chars)

#### Optional Fields:
- `displayName`, `phone`, `dateOfBirth`, `gender`, `country`, `city`, `address`
- `accountType`: "personal" | "business" | "enterprise" (default: "personal")

#### Success Response (201):
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "uuid",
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

#### Error Response (409):
```json
{
  "success": false,
  "message": "Username or email already exists",
  "statusCode": 409
}
```

---

### 2. Login
**POST** `/login`

Authenticate user and get access tokens.

#### Request Body:
```json
{
  "username": "john_doe",
  "password": "Password123"
}
```

#### Success Response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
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

#### Error Response (401):
```json
{
  "success": false,
  "message": "Invalid username or password",
  "statusCode": 401
}
```

**Note:** After 5 failed login attempts, account is locked for 30 minutes.

---

### 3. Get Profile (Protected)
**GET** `/profile`

Get complete user profile information.

#### Headers:
```
Authorization: Bearer <access_token>
```

#### Success Response (200):
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "John Doe",
      "phone": "+1234567890",
      "dateOfBirth": "1990-01-15",
      "gender": "male",
      "country": "USA",
      "city": "New York",
      "address": "123 Main St",
      "profileImageUrl": "https://example.com/image.jpg",
      "bio": "Software developer",
      "websiteUrl": "https://johndoe.com",
      "accountType": "personal",
      "accountStatus": "active",
      "emailVerified": false,
      "phoneVerified": false,
      "accountCreatedAt": "2024-01-01T00:00:00.000Z",
      "lastLogin": {
        "loginAt": "2024-01-15T10:00:00.000Z",
        "ipAddress": "192.168.1.1",
        "deviceType": "desktop"
      }
    }
  }
}
```

---

### 4. Update Profile (Protected)
**PUT** `/profile`

Update user profile information.

#### Headers:
```
Authorization: Bearer <access_token>
```

#### Request Body (all fields optional):
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "displayName": "Johnny",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-15",
  "gender": "male",
  "country": "USA",
  "city": "Los Angeles",
  "address": "456 Oak Ave",
  "bio": "Updated bio",
  "websiteUrl": "https://johndoe.com"
}
```

#### Success Response (200):
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "Johnny",
      "phone": "+1234567890",
      "dateOfBirth": "1990-01-15",
      "gender": "male",
      "country": "USA",
      "city": "Los Angeles",
      "address": "456 Oak Ave",
      "profileImageUrl": "https://example.com/image.jpg",
      "bio": "Updated bio",
      "websiteUrl": "https://johndoe.com"
    }
  }
}
```

---

### 5. Update Profile Image (Protected)
**PUT** `/profile/image`

Update user profile image.

#### Headers:
```
Authorization: Bearer <access_token>
```

#### Request Body:
```json
{
  "imageUrl": "https://example.com/profile-image.jpg"
}
```

#### Success Response (200):
```json
{
  "success": true,
  "message": "Profile image updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "profileImageUrl": "https://example.com/profile-image.jpg"
    }
  }
}
```

---

## 🧪 API Testing

### Using cURL

#### 1. Create Account:
```bash
curl -X POST http://localhost:3000/api/users/create-account \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "email": "test@example.com",
    "password": "Test1234",
    "firstName": "Test",
    "lastName": "User"
  }'
```

#### 2. Login:
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "password": "Test1234"
  }'
```

#### 3. Get Profile:
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### 4. Update Profile:
```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Updated",
    "lastName": "Name",
    "city": "New City"
  }'
```

#### 5. Update Profile Image:
```bash
curl -X PUT http://localhost:3000/api/users/profile/image \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "https://example.com/new-image.jpg"
  }'
```

---

### Using Postman

#### Collection Setup:

1. **Create Account**
   - Method: `POST`
   - URL: `http://localhost:3000/api/users/create-account`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
   ```json
   {
     "username": "test_user",
     "email": "test@example.com",
     "password": "Test1234",
     "firstName": "Test",
     "lastName": "User"
   }
   ```

2. **Login**
   - Method: `POST`
   - URL: `http://localhost:3000/api/users/login`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
   ```json
   {
     "username": "test_user",
     "password": "Test1234"
   }
   ```
   - **Save the `accessToken` from response for next requests**

3. **Get Profile**
   - Method: `GET`
   - URL: `http://localhost:3000/api/users/profile`
   - Headers: 
     - `Authorization: Bearer {{accessToken}}`
     - (Create environment variable `accessToken` in Postman)

4. **Update Profile**
   - Method: `PUT`
   - URL: `http://localhost:3000/api/users/profile`
   - Headers: 
     - `Authorization: Bearer {{accessToken}}`
     - `Content-Type: application/json`
   - Body (raw JSON):
   ```json
   {
     "firstName": "Updated",
     "city": "New City"
   }
   ```

5. **Update Profile Image**
   - Method: `PUT`
   - URL: `http://localhost:3000/api/users/profile/image`
   - Headers: 
     - `Authorization: Bearer {{accessToken}}`
     - `Content-Type: application/json`
   - Body (raw JSON):
   ```json
   {
     "imageUrl": "https://example.com/image.jpg"
   }
   ```

---

### Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Create new request:
   - Method: `POST`
   - URL: `http://localhost:3000/api/users/create-account`
   - Body (JSON):
   ```json
   {
     "username": "test_user",
     "email": "test@example.com",
     "password": "Test1234",
     "firstName": "Test",
     "lastName": "User"
   }
   ```

---

## 💻 Frontend Integration

### React Example

#### 1. API Service Setup

Create `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:3000/api/users';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('accessToken');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

// API Methods
export const usersAPI = {
  // Create Account
  createAccount: async (userData) => {
    return apiCall('/create-account', {
      method: 'POST',
      body: userData,
    });
  },

  // Login
  login: async (credentials) => {
    const data = await apiCall('/login', {
      method: 'POST',
      body: credentials,
    });
    
    // Save tokens
    if (data.data.accessToken) {
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
    }
    
    return data;
  },

  // Get Profile
  getProfile: async () => {
    return apiCall('/profile', {
      method: 'GET',
    });
  },

  // Update Profile
  updateProfile: async (profileData) => {
    return apiCall('/profile', {
      method: 'PUT',
      body: profileData,
    });
  },

  // Update Profile Image
  updateProfileImage: async (imageUrl) => {
    return apiCall('/profile/image', {
      method: 'PUT',
      body: { imageUrl },
    });
  },

  // Logout
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
};
```

---

#### 2. React Components

##### Registration Form Component:

```jsx
import React, { useState } from 'react';
import { usersAPI } from '../services/api';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    displayName: '',
    phone: '',
    accountType: 'personal',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await usersAPI.createAccount(formData);
      alert('Account created successfully!');
      console.log('User created:', response.data.user);
      // Redirect to login or dashboard
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Account</h2>
      
      {error && <div style={{ color: 'red' }}>{error}</div>}
      
      <input
        type="text"
        name="username"
        placeholder="Username"
        value={formData.username}
        onChange={handleChange}
        required
      />
      
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
      />
      
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
        minLength={8}
      />
      
      <input
        type="text"
        name="firstName"
        placeholder="First Name"
        value={formData.firstName}
        onChange={handleChange}
        required
      />
      
      <input
        type="text"
        name="lastName"
        placeholder="Last Name"
        value={formData.lastName}
        onChange={handleChange}
        required
      />
      
      <input
        type="text"
        name="displayName"
        placeholder="Display Name"
        value={formData.displayName}
        onChange={handleChange}
      />
      
      <input
        type="tel"
        name="phone"
        placeholder="Phone"
        value={formData.phone}
        onChange={handleChange}
      />
      
      <select
        name="accountType"
        value={formData.accountType}
        onChange={handleChange}
      >
        <option value="personal">Personal</option>
        <option value="business">Business</option>
        <option value="enterprise">Enterprise</option>
      </select>
      
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Account'}
      </button>
    </form>
  );
};

export default RegisterForm;
```

##### Login Component:

```jsx
import React, { useState } from 'react';
import { usersAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const LoginForm = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await usersAPI.login(credentials);
      console.log('Login successful:', response.data.user);
      
      // Save user data if needed
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Login</h2>
      
      {error && <div style={{ color: 'red' }}>{error}</div>}
      
      <input
        type="text"
        name="username"
        placeholder="Username or Email"
        value={credentials.username}
        onChange={handleChange}
        required
      />
      
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={credentials.password}
        onChange={handleChange}
        required
      />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};

export default LoginForm;
```

##### Profile Component:

```jsx
import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await usersAPI.getProfile();
      setProfile(response.data.user);
      setFormData(response.data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await usersAPI.updateProfile(formData);
      setProfile(response.data.user);
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpdate = async (imageUrl) => {
    setLoading(true);

    try {
      const response = await usersAPI.updateProfileImage(imageUrl);
      setProfile(response.data.user);
      alert('Profile image updated!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) return <div>Loading...</div>;

  return (
    <div>
      <h2>Profile</h2>
      
      {error && <div style={{ color: 'red' }}>{error}</div>}
      
      {profile && (
        <>
          {profile.profileImageUrl && (
            <img 
              src={profile.profileImageUrl} 
              alt="Profile" 
              style={{ width: 100, height: 100, borderRadius: '50%' }}
            />
          )}
          
          <button onClick={() => {
            const url = prompt('Enter image URL:');
            if (url) handleImageUpdate(url);
          }}>
            Change Image
          </button>
          
          {!editMode ? (
            <>
              <div>Name: {profile.firstName} {profile.lastName}</div>
              <div>Email: {profile.email}</div>
              <div>Phone: {profile.phone || 'Not set'}</div>
              <div>City: {profile.city || 'Not set'}</div>
              <div>Bio: {profile.bio || 'Not set'}</div>
              
              <button onClick={() => setEditMode(true)}>Edit Profile</button>
            </>
          ) : (
            <form onSubmit={handleUpdate}>
              <input
                type="text"
                name="firstName"
                value={formData.firstName || ''}
                onChange={handleChange}
                placeholder="First Name"
              />
              
              <input
                type="text"
                name="lastName"
                value={formData.lastName || ''}
                onChange={handleChange}
                placeholder="Last Name"
              />
              
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                placeholder="Phone"
              />
              
              <input
                type="text"
                name="city"
                value={formData.city || ''}
                onChange={handleChange}
                placeholder="City"
              />
              
              <textarea
                name="bio"
                value={formData.bio || ''}
                onChange={handleChange}
                placeholder="Bio"
              />
              
              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              
              <button type="button" onClick={() => setEditMode(false)}>
                Cancel
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};

export default ProfilePage;
```

---

### Vue.js Example

```vue
<template>
  <div class="profile">
    <h2>Profile</h2>
    
    <div v-if="loading">Loading...</div>
    <div v-if="error" class="error">{{ error }}</div>
    
    <div v-if="profile">
      <img 
        v-if="profile.profileImageUrl" 
        :src="profile.profileImageUrl" 
        alt="Profile"
      />
      
      <form @submit.prevent="updateProfile">
        <input v-model="formData.firstName" placeholder="First Name" />
        <input v-model="formData.lastName" placeholder="Last Name" />
        <input v-model="formData.city" placeholder="City" />
        <textarea v-model="formData.bio" placeholder="Bio"></textarea>
        
        <button type="submit" :disabled="loading">
          {{ loading ? 'Saving...' : 'Save' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
import { usersAPI } from '@/services/api';

export default {
  data() {
    return {
      profile: null,
      formData: {},
      loading: false,
      error: '',
    };
  },
  async mounted() {
    await this.loadProfile();
  },
  methods: {
    async loadProfile() {
      try {
        const response = await usersAPI.getProfile();
        this.profile = response.data.user;
        this.formData = { ...response.data.user };
      } catch (err) {
        this.error = err.message;
      }
    },
    async updateProfile() {
      this.loading = true;
      try {
        const response = await usersAPI.updateProfile(this.formData);
        this.profile = response.data.user;
        alert('Profile updated!');
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
```

---

## ⚠️ Error Handling

### Common Error Responses:

#### 400 - Bad Request (Validation Error):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ],
  "statusCode": 400
}
```

#### 401 - Unauthorized:
```json
{
  "success": false,
  "message": "Invalid username or password",
  "statusCode": 401
}
```

#### 403 - Forbidden:
```json
{
  "success": false,
  "message": "Account is locked until 2024-01-15T10:30:00.000Z",
  "statusCode": 403
}
```

#### 404 - Not Found:
```json
{
  "success": false,
  "message": "User not found",
  "statusCode": 404
}
```

#### 409 - Conflict:
```json
{
  "success": false,
  "message": "Username or email already exists",
  "statusCode": 409
}
```

#### 500 - Internal Server Error:
```json
{
  "success": false,
  "message": "Failed to create account",
  "statusCode": 500
}
```

---

## 🔒 Security Notes

1. **Password Requirements:**
   - Minimum 8 characters
   - Must contain uppercase, lowercase, and number
   - Store only hashed passwords (bcrypt)

2. **Account Locking:**
   - Account locked after 5 failed login attempts
   - Lock duration: 30 minutes

3. **Token Storage:**
   - Store tokens securely (httpOnly cookies recommended for production)
   - Implement token refresh mechanism

4. **HTTPS:**
   - Always use HTTPS in production

---

## 📝 Testing Checklist

- [ ] Create account with valid data
- [ ] Create account with duplicate username/email (should fail)
- [ ] Login with correct credentials
- [ ] Login with wrong password (should fail)
- [ ] Login with locked account (should fail)
- [ ] Get profile with valid token
- [ ] Get profile without token (should fail)
- [ ] Update profile with valid data
- [ ] Update profile image
- [ ] Test validation errors (invalid email, short password, etc.)

---

## 🚀 Quick Start Examples

### JavaScript/TypeScript Fetch API:

```javascript
// Login and get token
const loginResponse = await fetch('http://localhost:3000/api/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'test_user',
    password: 'Test1234'
  })
});

const loginData = await loginResponse.json();
const token = loginData.data.accessToken;

// Use token for protected routes
const profileResponse = await fetch('http://localhost:3000/api/users/profile', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const profileData = await profileResponse.json();
console.log(profileData);
```

---

**For more details, check the main API documentation or contact support.**




