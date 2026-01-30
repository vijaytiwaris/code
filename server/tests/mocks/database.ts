// Mock for database

export const mockDatabase = {
  connection: {
    readyState: 1,
    host: 'localhost',
    port: 27017,
    name: 'test-db',
  },
  models: {
    User: {
      findById: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      updateOne: jest.fn(),
      deleteOne: jest.fn(),
      countDocuments: jest.fn(),
      aggregate: jest.fn(),
    },
  },
};

// Mock Mongoose
jest.mock('mongoose', () => ({
  connect: jest.fn().mockResolvedValue(mockDatabase),
  connection: mockDatabase.connection,
  model: jest.fn(),
  Schema: jest.fn(),
  Types: {
    ObjectId: jest.fn(),
  },
}));

// Mock database configuration
jest.mock('@/config/database', () => ({
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

// Mock User model
jest.mock('@/models/User', () => ({
  User: mockDatabase.models.User,
}));

