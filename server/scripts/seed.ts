// Database seeding script

import { connectDatabase } from '@/config/database';
import { User } from '@/models';
import { hashPassword } from '@/utils/encryption';
import { UserRole } from '@/types/common';
import logger from '@/utils/logger';

const seedDatabase = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();

    // Clear existing data
    await User.deleteMany({});

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@example.com',
      password: await hashPassword('Admin123!'),
      role: UserRole.ADMIN,
      isEmailVerified: true,
      isActive: true,
    });

    await adminUser.save();

    // Create test users
    const testUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: await hashPassword('Password123!'),
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        password: await hashPassword('Password123!'),
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
      },
      {
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob@example.com',
        password: await hashPassword('Password123!'),
        role: UserRole.MODERATOR,
        isEmailVerified: false,
        isActive: true,
      },
    ];

    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
    }

    logger.info('Database seeded successfully');
    logger.info('Admin user: admin@example.com / Admin123!');
    logger.info('Test users created with password: Password123!');

    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();

