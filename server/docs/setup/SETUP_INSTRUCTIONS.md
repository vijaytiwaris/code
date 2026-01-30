# PostgreSQL Setup Instructions

## Quick Setup

### Step 1: Create Database and User

**Option A: Using psql command line:**
```bash
# Connect as postgres superuser
psql -U postgres

# Then run these commands:
CREATE DATABASE postgre;
CREATE USER postgre WITH PASSWORD 'ekta';
GRANT ALL PRIVILEGES ON DATABASE postgre TO postgre;
\c postgre
GRANT ALL ON SCHEMA public TO postgre;
\q
```

**Option B: Using the SQL script:**
```bash
# Copy the setup-database.sql content and run in psql
psql -U postgres -f scripts/setup-database.sql
```

**Option C: Using pgAdmin:**
1. Open pgAdmin
2. Right-click "Login/Group Roles" → Create → Login/Group Role
   - Name: `postgre`
   - Password: `ekta`
3. Right-click "Databases" → Create → Database
   - Database: `postgre`
   - Owner: `postgre`

### Step 2: Test Connection
```bash
npm run test-db
```

### Step 3: Run Migration
```bash
npm run migrate
```

## Troubleshooting

### Error: "password authentication failed"
- Verify user exists: `SELECT * FROM pg_user WHERE usename = 'postgre';`
- Reset password: `ALTER USER postgre WITH PASSWORD 'ekta';`
- Check pg_hba.conf for authentication method

### Error: "database does not exist"
- Create database: `CREATE DATABASE postgre;`

### Error: "connection refused"
- Check if PostgreSQL service is running
- Verify port 5432 is not blocked by firewall
- Check PostgreSQL is listening: `netstat -an | findstr 5432`

### Error: "permission denied"
- Grant privileges: `GRANT ALL PRIVILEGES ON DATABASE postgre TO postgre;`

