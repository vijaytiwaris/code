// Test fixtures for users

import { User } from '@/models';
import { hashPassword } from '@/utils/encryption';
import { UserRole } from '@/types/common';

export const createTestUser = async (overrides: any = {}) => {
  const defaultUser = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: await hashPassword('Password123!'),
    role: UserRole.USER,
    isEmailVerified: true,
    isActive: true,
    ...overrides,
  };

  const user = new User(defaultUser);
  await user.save();
  return user;
};

export const createTestAdmin = async (overrides: any = {}) => {
  const defaultAdmin = {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    password: await hashPassword('Admin123!'),
    role: UserRole.ADMIN,
    isEmailVerified: true,
    isActive: true,
    ...overrides,
  };

  const admin = new User(defaultAdmin);
  await admin.save();
  return admin;
};

export const createTestModerator = async (overrides: any = {}) => {
  const defaultModerator = {
    firstName: 'Moderator',
    lastName: 'User',
    email: 'moderator@example.com',
    password: await hashPassword('Moderator123!'),
    role: UserRole.MODERATOR,
    isEmailVerified: true,
    isActive: true,
    ...overrides,
  };

  const moderator = new User(defaultModerator);
  await moderator.save();
  return moderator;
};

export const createTestUsers = async (count: number = 5) => {
  const users = [];
  
  for (let i = 0; i < count; i++) {
    const user = await createTestUser({
      firstName: `User${i + 1}`,
      lastName: 'Test',
      email: `user${i + 1}@example.com`,
    });
    users.push(user);
  }
  
  return users;
};

export const createInactiveUser = async (overrides: any = {}) => {
  return createTestUser({
    isActive: false,
    ...overrides,
  });
};

export const createUnverifiedUser = async (overrides: any = {}) => {
  return createTestUser({
    isEmailVerified: false,
    ...overrides,
  });
};

export const userFixtures = {
  validUser: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: 'Password123!',
    confirmPassword: 'Password123!',
  },
  
  invalidUser: {
    firstName: '',
    lastName: 'Doe',
    email: 'invalid-email',
    password: '123',
    confirmPassword: '456',
  },
  
  adminUser: {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    password: 'Admin123!',
    confirmPassword: 'Admin123!',
  },
  
  moderatorUser: {
    firstName: 'Moderator',
    lastName: 'User',
    email: 'moderator@example.com',
    password: 'Moderator123!',
    confirmPassword: 'Moderator123!',
  },
  
  loginCredentials: {
    valid: {
      email: 'john@example.com',
      password: 'Password123!',
    },
    invalid: {
      email: 'john@example.com',
      password: 'WrongPassword123!',
    },
    nonExistent: {
      email: 'nonexistent@example.com',
      password: 'Password123!',
    },
  },
  
  updateData: {
    valid: {
      firstName: 'Johnny',
      lastName: 'Doe',
      phone: '+1234567890',
    },
    invalid: {
      firstName: '',
      lastName: 'Doe',
      phone: 'invalid-phone',
    },
  },
};

