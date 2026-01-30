# Database Documentation

## Database Schema

### User Model
```typescript
interface User {
  _id: ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'admin' | 'moderator' | 'user';
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  preferences: {
    theme: 'light' | 'dark';
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
      marketing: boolean;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}
```

## Database Indexes

### User Collection Indexes
```javascript
// Unique email index
db.users.createIndex({ email: 1 }, { unique: true });

// Role index for filtering
db.users.createIndex({ role: 1 });

// Active status index
db.users.createIndex({ isActive: 1 });

// Created date index for sorting
db.users.createIndex({ createdAt: -1 });

// Last login index for activity tracking
db.users.createIndex({ lastLoginAt: -1 });

// Compound index for user queries
db.users.createIndex({ 
  role: 1, 
  isActive: 1, 
  createdAt: -1 
});
```

## Database Queries

### Common Queries

#### Get Active Users
```javascript
db.users.find({ isActive: true });
```

#### Get Users by Role
```javascript
db.users.find({ role: 'user' });
```

#### Get Recent Users
```javascript
db.users.find({ 
  createdAt: { $gte: new Date('2024-01-01') } 
}).sort({ createdAt: -1 });
```

#### Search Users
```javascript
db.users.find({
  $or: [
    { firstName: { $regex: 'john', $options: 'i' } },
    { lastName: { $regex: 'john', $options: 'i' } },
    { email: { $regex: 'john', $options: 'i' } }
  ]
});
```

#### Get User Statistics
```javascript
db.users.aggregate([
  {
    $group: {
      _id: '$role',
      count: { $sum: 1 },
      activeCount: {
        $sum: { $cond: ['$isActive', 1, 0] }
      }
    }
  }
]);
```

## Database Migrations

### Migration 1: Add User Indexes
```javascript
// Add indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });
db.users.createIndex({ createdAt: -1 });
```

### Migration 2: Add User Preferences
```javascript
// Add default preferences to existing users
db.users.updateMany(
  { preferences: { $exists: false } },
  {
    $set: {
      preferences: {
        theme: 'light',
        language: 'en',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: true,
          sms: false,
          marketing: false
        }
      }
    }
  }
);
```

### Migration 3: Add User Activity Tracking
```javascript
// Add lastLoginAt field to existing users
db.users.updateMany(
  { lastLoginAt: { $exists: false } },
  { $set: { lastLoginAt: null } }
);
```

## Database Seeding

### Seed Admin User
```javascript
db.users.insertOne({
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@example.com',
  password: '$2b$10$...', // Hashed password
  role: 'admin',
  isEmailVerified: true,
  isActive: true,
  preferences: {
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: false
    }
  },
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### Seed Test Users
```javascript
const testUsers = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: '$2b$10$...',
    role: 'user',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'light',
      language: 'en',
      timezone: 'UTC',
      notifications: {
        email: true,
        push: true,
        sms: false,
        marketing: false
      }
    },
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ... more test users
];

db.users.insertMany(testUsers);
```

## Database Performance

### Query Optimization

#### Use Projection
```javascript
// Only select needed fields
db.users.find({}, { firstName: 1, lastName: 1, email: 1 });
```

#### Use Limit and Skip for Pagination
```javascript
// Paginated query
db.users.find({})
  .sort({ createdAt: -1 })
  .skip(0)
  .limit(10);
```

#### Use Aggregation for Complex Queries
```javascript
// Get user statistics
db.users.aggregate([
  {
    $group: {
      _id: '$role',
      count: { $sum: 1 },
      activeCount: {
        $sum: { $cond: ['$isActive', 1, 0] }
      },
      avgAge: {
        $avg: {
          $divide: [
            { $subtract: [new Date(), '$createdAt'] },
            1000 * 60 * 60 * 24 * 365
          ]
        }
      }
    }
  }
]);
```

### Index Usage

#### Check Index Usage
```javascript
// Explain query execution
db.users.find({ email: 'john@example.com' }).explain('executionStats');
```

#### Monitor Index Performance
```javascript
// Get index statistics
db.users.getIndexes();
db.users.aggregate([{ $indexStats: {} }]);
```

## Database Backup

### Manual Backup
```bash
# Create backup
mongodump --db node-express-proto --out /backup/$(date +%Y%m%d)

# Compress backup
tar -czf backup-$(date +%Y%m%d).tar.gz /backup/$(date +%Y%m%d)
```

### Automated Backup
```bash
#!/bin/bash
# backup-db.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/$DATE"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
mongodump --db node-express-proto --out $BACKUP_DIR

# Compress backup
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR

# Remove uncompressed backup
rm -rf $BACKUP_DIR

# Upload to cloud storage (optional)
# aws s3 cp $BACKUP_DIR.tar.gz s3://your-backup-bucket/
```

## Database Restore

### Restore from Backup
```bash
# Extract backup
tar -xzf backup-20240101.tar.gz

# Restore database
mongorestore --db node-express-proto /backup/20240101/node-express-proto
```

## Database Monitoring

### Health Checks
```javascript
// Check database connection
db.adminCommand('ping');

// Check database stats
db.stats();

// Check collection stats
db.users.stats();
```

### Performance Monitoring
```javascript
// Get slow queries
db.setProfilingLevel(2, { slowms: 100 });
db.system.profile.find().sort({ ts: -1 }).limit(5);

// Get current operations
db.currentOp();
```

## Database Security

### User Authentication
```javascript
// Create database user
use admin;
db.createUser({
  user: 'app-user',
  pwd: 'secure-password',
  roles: [
    { role: 'readWrite', db: 'node-express-proto' }
  ]
});
```

### Connection Security
```javascript
// Use authentication in connection string
mongodb://app-user:secure-password@localhost:27017/node-express-proto?authSource=admin
```

### Data Encryption
```javascript
// Enable encryption at rest
mongod --enableEncryption --encryptionKeyFile /path/to/keyfile
```

## Database Maintenance

### Regular Maintenance Tasks

#### Update Statistics
```javascript
// Update collection statistics
db.users.reIndex();
```

#### Clean Up Old Data
```javascript
// Remove inactive users older than 1 year
db.users.deleteMany({
  isActive: false,
  lastLoginAt: { $lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
});
```

#### Optimize Collections
```javascript
// Compact collection
db.runCommand({ compact: 'users' });
```

### Monitoring Queries

#### Check Database Size
```javascript
db.stats().dataSize;
```

#### Check Index Size
```javascript
db.users.totalIndexSize();
```

#### Check Collection Count
```javascript
db.users.countDocuments();
```

## Troubleshooting

### Common Issues

1. **Connection Timeout**
   - Check MongoDB service status
   - Verify connection string
   - Check firewall settings

2. **Index Issues**
   - Rebuild indexes: `db.users.reIndex()`
   - Check index usage: `db.users.getIndexes()`

3. **Performance Issues**
   - Check slow queries: `db.system.profile.find()`
   - Optimize queries with proper indexes
   - Use projection to limit fields

4. **Memory Issues**
   - Monitor memory usage: `db.serverStatus().mem`
   - Adjust cache size: `mongod --wiredTigerCacheSizeGB 2`

### Log Analysis
```bash
# Check MongoDB logs
tail -f /var/log/mongodb/mongod.log

# Check for errors
grep -i error /var/log/mongodb/mongod.log

# Check slow operations
grep -i slow /var/log/mongodb/mongod.log
```

