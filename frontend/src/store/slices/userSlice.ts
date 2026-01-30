// User slice with async thunks

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { UserProfile, UserPreferences, UpdateProfileData } from '@/types/user';
import { userService } from '@/services';

// Async Thunks for API calls using axios
export const getProfileAsync = createAsyncThunk(
  'user/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await userService.getProfile();
      console.log('[Redux] getProfileAsync response:', response);
      
      if (response.success && response.data) {
        // Backend returns { user: {...} } structure, so we need to handle it
        const userData = (response.data as any).user || response.data;
        console.log('[Redux] Extracted user data:', userData);
        
        // Map backend response to frontend UserProfile structure
        const mappedProfile: UserProfile = {
          id: userData.id || '',
          email: userData.email || '',
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          displayName: userData.displayName,
          phone: userData.phone,
          avatar: userData.profileImageUrl,
          bio: userData.bio,
          website: userData.websiteUrl,
          dateOfBirth: userData.dateOfBirth,
          gender: userData.gender,
          country: userData.country,
          city: userData.city,
          address: userData.address,
          preferences: userData.preferences || undefined,
          // Map to accountInfo structure for compatibility
          accountInfo: {
            firstName: userData.firstName,
            lastName: userData.lastName,
            displayName: userData.displayName,
            phone: userData.phone,
            dateOfBirth: userData.dateOfBirth,
            gender: userData.gender,
            country: userData.country,
            city: userData.city,
            address: userData.address,
            profileImageUrl: userData.profileImageUrl,
            websiteUrl: userData.websiteUrl,
            bio: userData.bio,
          },
          credentials: {
            email: userData.email,
          },
        };
        
        console.log('[Redux] Mapped profile:', mappedProfile);
        return mappedProfile;
      }
      return rejectWithValue(response.message || 'Failed to fetch profile');
    } catch (error: any) {
      console.error('[Redux] getProfileAsync error:', error);
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to fetch profile');
    }
  }
);

export const updateProfileAsync = createAsyncThunk(
  'user/updateProfile',
  async (data: UpdateProfileData, { rejectWithValue }) => {
    try {
      const response = await userService.updateProfile(data);
      console.log('[Redux] updateProfileAsync response:', response);
      
      if (response.success && response.data) {
        // Backend returns { user: {...} } structure, so we need to handle it
        const userData = (response.data as any).user || response.data;
        console.log('[Redux] Extracted updated user data:', userData);
        
        // Map backend response to frontend UserProfile structure
        const mappedProfile: UserProfile = {
          id: userData.id || '',
          email: userData.email || '',
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          displayName: userData.displayName,
          phone: userData.phone,
          avatar: userData.profileImageUrl,
          bio: userData.bio,
          website: userData.websiteUrl,
          dateOfBirth: userData.dateOfBirth,
          gender: userData.gender,
          country: userData.country,
          city: userData.city,
          address: userData.address,
          preferences: userData.preferences || undefined,
          // Map to accountInfo structure for compatibility
          accountInfo: {
            firstName: userData.firstName,
            lastName: userData.lastName,
            displayName: userData.displayName,
            phone: userData.phone,
            dateOfBirth: userData.dateOfBirth,
            gender: userData.gender,
            country: userData.country,
            city: userData.city,
            address: userData.address,
            profileImageUrl: userData.profileImageUrl,
            websiteUrl: userData.websiteUrl,
            bio: userData.bio,
          },
          credentials: {
            email: userData.email,
          },
        };
        
        console.log('[Redux] Mapped updated profile:', mappedProfile);
        return mappedProfile;
      }
      return rejectWithValue(response.message || 'Failed to update profile');
    } catch (error: any) {
      console.error('[Redux] updateProfileAsync error:', error);
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to update profile');
    }
  }
);

export const updateProfileImageAsync = createAsyncThunk(
  'user/updateProfileImage',
  async (imageUrl: string, { rejectWithValue }) => {
    try {
      const response = await userService.updateProfileImage(imageUrl);
      if (response.success && response.data) {
        return response.data;
      }
      return rejectWithValue(response.message || 'Failed to update profile image');
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Failed to update profile image');
    }
  }
);

export const uploadProfileImageAsync = createAsyncThunk(
  'user/uploadProfileImage',
  async (file: File, { rejectWithValue }) => {
    console.log('[Redux] uploadProfileImageAsync called with file:', file.name);
    try {
      const response = await userService.uploadProfileImage(file);
      console.log('[Redux] Service response:', response);
      if (response.success && response.data) {
        console.log('[Redux] Upload successful, returning data');
        return response.data;
      }
      console.error('[Redux] Upload failed:', response.message);
      return rejectWithValue(response.message || 'Failed to upload profile image');
    } catch (error: any) {
      console.error('[Redux] Upload exception:', error);
      const errorMessage = error?.response?.data?.message 
        || error?.message 
        || 'Failed to upload profile image';
      return rejectWithValue(errorMessage);
    }
  }
);

interface UserState {
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  preferences: null,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      state.preferences = action.payload.preferences || null;
      state.isLoading = false;
      state.error = null;
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    updatePreferences: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      if (state.preferences) {
        const updated = { ...state.preferences };
        if (action.payload.theme !== undefined) updated.theme = action.payload.theme;
        if (action.payload.language !== undefined) updated.language = action.payload.language;
        if (action.payload.timezone !== undefined) updated.timezone = action.payload.timezone;
        if (action.payload.notifications) {
          updated.notifications = { ...updated.notifications, ...action.payload.notifications };
        }
        state.preferences = updated;
      }
      if (state.profile && state.profile.preferences) {
        const updated = { ...state.profile.preferences };
        if (action.payload.theme !== undefined) updated.theme = action.payload.theme;
        if (action.payload.language !== undefined) updated.language = action.payload.language;
        if (action.payload.timezone !== undefined) updated.timezone = action.payload.timezone;
        if (action.payload.notifications) {
          updated.notifications = { ...updated.notifications, ...action.payload.notifications };
        }
        state.profile.preferences = updated;
      }
    },
    clearProfile: (state) => {
      state.profile = null;
      state.preferences = null;
      state.isLoading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Get Profile
    builder
      .addCase(getProfileAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getProfileAsync.fulfilled, (state, action) => {
        console.log('[Redux] Profile fetched successfully:', action.payload);
        state.profile = action.payload;
        state.preferences = action.payload.preferences || null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(getProfileAsync.rejected, (state, action) => {
        console.error('[Redux] Profile fetch failed:', action.payload);
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Profile
    builder
      .addCase(updateProfileAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfileAsync.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.preferences = action.payload.preferences || null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateProfileAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Profile Image (URL)
    builder
      .addCase(updateProfileImageAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfileImageAsync.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.preferences = action.payload.preferences || null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updateProfileImageAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Upload Profile Image (File)
    builder
      .addCase(uploadProfileImageAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadProfileImageAsync.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.preferences = action.payload.preferences || null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(uploadProfileImageAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setError,
  setProfile,
  updateProfile,
  updatePreferences,
  clearProfile,
  clearError,
} = userSlice.actions;

export default userSlice.reducer;

