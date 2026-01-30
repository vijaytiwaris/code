// Database related types

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  max?: number; // Maximum number of clients in the pool
  min?: number; // Minimum number of clients in the pool
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
  statement_timeout?: number; // Statement timeout in milliseconds
  query_timeout?: number; // Query timeout in milliseconds
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  retryDelayOnFailover: number;
  maxRetriesPerRequest: number;
}

export interface QueryOptions {
  page?: number;
  limit?: number;
  sort?: Record<string, 'ASC' | 'DESC'>;
  select?: string;
  populate?: string | string[];
  lean?: boolean;
}

export interface DatabaseConnection {
  isConnected: boolean;
  host: string;
  port: number;
  database: string;
}

export interface Migration {
  version: string;
  description: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

export interface SeedData {
  users: any[];
  roles: any[];
  permissions: any[];
}

