# PostgreSQL Setup Instructions

## Windows (using pgAdmin or Command Line)

### Option 1: Using psql (Command Line)

1. Open PostgreSQL Command Line (psql) as Administrator
2. Connect as superuser (usually `postgres`):
   ```sql
   psql -U postgres
   ```

3. Create database and user:
   ```sql
   -- Create database
   CREATE DATABASE postgre;

   -- Create user
   CREATE USER postgre WITH PASSWORD 'ekta';

   -- Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE postgre TO postgre;

   -- Connect to the new database
   \c postgre

   -- Grant schema privileges
   GRANT ALL ON SCHEMA public TO postgre;
   ```

### Option 2: Using pgAdmin

1. Open pgAdmin
2. Right-click on "Login/Group Roles" → Create → Login/Group Role
   - Name: `postgre`
   - Password: `ekta`
   - Privileges: Check "Can login?"
3. Right-click on "Databases" → Create → Database
   - Database: `postgre`
   - Owner: `postgre`

### Verify Connection

Test the connection:
```bash
psql -U postgre -d postgre -h localhost
# Enter password when prompted: ekta
```

### Common Issues

1. **PostgreSQL not running**: Start PostgreSQL service from Services (services.msc)
2. **Connection refused**: Check if PostgreSQL is listening on port 5432
3. **Password authentication failed**: 
   - Verify user exists: `SELECT * FROM pg_user WHERE usename = 'postgre';`
   - Reset password: `ALTER USER postgre WITH PASSWORD 'ekta';`

