// Authentication slice with async thunks

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, AuthUser, AuthTokens, LoginCredentials, RegisterData } from '@/types/auth';
import { authService } from '@/services';

// Async Thunks for API calls using axios
export const loginAsync = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      if (response.success && response.data) {
        // Save tokens to localStorage
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        return response.data;
      }
      return rejectWithValue(response.message || 'Login failed');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Login failed');
    }
  }
);

export const registerAsync = createAsyncThunk(
  'auth/register',
  async (userData: RegisterData, { rejectWithValue }) => {
    try {
      const response = await authService.register(userData);
      if (response.success) {
        return response.data;
      }
      return rejectWithValue(response.message || 'Registration failed');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Registration failed');
    }
  }
);

export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
      // Clear tokens from localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return true;
    } catch (error: any) {
      // Even if API call fails, clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Logout failed');
    }
  }
);

export const verifyEmailAsync = createAsyncThunk(
  'auth/verifyEmail',
  async (token: string, { rejectWithValue }) => {
    try {
      const response = await authService.verifyEmail(token);
      if (response.success) {
        return true;
      }
      return rejectWithValue(response.message || 'Email verification failed');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Email verification failed');
    }
  }
);

export const forgotPasswordAsync = createAsyncThunk(
  'auth/forgotPassword',
  async (email: string, { rejectWithValue }) => {
    try {
      const response = await authService.forgotPassword({ email });
      if (response.success) {
        return true;
      }
      return rejectWithValue(response.message || 'Failed to send reset email');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to send reset email');
    }
  }
);

export const resetPasswordAsync = createAsyncThunk(
  'auth/resetPassword',
  async ({ token, password }: { token: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await authService.resetPassword(token, password);
      if (response.success) {
        return true;
      }
      return rejectWithValue(response.message || 'Failed to reset password');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to reset password');
    }
  }
);

const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    loginSuccess: (state, action: PayloadAction<{ user: AuthUser; tokens: AuthTokens }>) => {
      state.user = action.payload.user;
      state.tokens = action.payload.tokens;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      
      // Clear user data from localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('authState');
    },
    updateUser: (state, action: PayloadAction<Partial<AuthUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        // Update user in localStorage
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    restoreAuthState: (state) => {
      // Restore authentication state from localStorage
      try {
        const userStr = localStorage.getItem('user');
        const authStateStr = localStorage.getItem('authState');
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (userStr && authStateStr && accessToken && refreshToken) {
          const user = JSON.parse(userStr) as AuthUser;
          const authState = JSON.parse(authStateStr);
          
          state.user = user;
          state.tokens = {
            accessToken,
            refreshToken,
            expiresIn: authState.tokens?.expiresIn || 3600,
          };
          state.isAuthenticated = true;
        }
      } catch (error) {
        // If parsing fails, clear localStorage
        console.error('Error restoring auth state:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('authState');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.tokens = {
          accessToken: action.payload.accessToken,
          refreshToken: action.payload.refreshToken,
          expiresIn: 3600,
        };
        state.isAuthenticated = true;
        state.isLoading = false;
        state.error = null;
        
        // Save user data to localStorage for persistence
        localStorage.setItem('user', JSON.stringify(action.payload.user));
        localStorage.setItem('authState', JSON.stringify({
          isAuthenticated: true,
          tokens: {
            accessToken: action.payload.accessToken,
            refreshToken: action.payload.refreshToken,
            expiresIn: 3600,
          },
        }));
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerAsync.fulfilled, (state, action) => {
        state.user = action.payload?.user || null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(registerAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder
      .addCase(logoutAsync.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutAsync.fulfilled, (state) => {
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.error = null;
        
        // Clear user data from localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('authState');
      })
      .addCase(logoutAsync.rejected, (state, action) => {
        // Even if logout fails, clear the state
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.error = action.payload as string;
        
        // Clear user data from localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('authState');
      });

    // Forgot Password
    builder
      .addCase(forgotPasswordAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPasswordAsync.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(forgotPasswordAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Reset Password
    builder
      .addCase(resetPasswordAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPasswordAsync.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(resetPasswordAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Verify Email
    builder
      .addCase(verifyEmailAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyEmailAsync.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
        // Update user email verification status if user is logged in
        if (state.user) {
          state.user.emailVerified = true;
          state.user.isEmailVerified = true;
        }
      })
      .addCase(verifyEmailAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setError,
  loginSuccess,
  loginFailure,
  logout,
  updateUser,
  clearError,
  restoreAuthState,
} = authSlice.actions;

export default authSlice.reducer;

