# Documentation Index

## 📚 Documentation Structure

### 📖 API Documentation (`docs/api/`)
- [Complete Auth APIs](api/COMPLETE_AUTH_APIS.md) - Complete authentication system APIs
- [Admin APIs](api/ADMIN_APIS.md) - Admin user management APIs
- [Users Schema API](api/USERS_SCHEMA_API.md) - Users schema API documentation
- [Postman Testing Guide](api/POSTMAN_TESTING.md) - Postman testing instructions
- [Quick Testing Guide](api/QUICK_TESTING_GUIDE.md) - Quick API testing reference
- [API Documentation](api/API.md) - General API documentation

### 🛠️ Setup & Configuration (`docs/setup/`)
- [Database Setup](setup/DATABASE_SETUP_README.md) - Database setup guide
- [Email Verification Testing](setup/EMAIL_VERIFICATION_TESTING.md) - Email verification testing guide
- [Complete Auth Setup](setup/SETUP_COMPLETE_AUTH.md) - Complete auth system setup
- [Nodemon Troubleshooting](setup/NODEMON_TROUBLESHOOTING.md) - Nodemon configuration and troubleshooting
- [Redis Setup](setup/REDIS_SETUP.md) - Redis configuration guide
- [Logs Guide](setup/LOGS_GUIDE.md) - Logging system guide
- [Database Documentation](setup/DATABASE.md) - Database schema documentation
- [Setup Instructions](setup/SETUP_INSTRUCTIONS.md) - General setup instructions
- [PostgreSQL Setup](setup/setupPostgres.md) - PostgreSQL setup guide
- [Users Schema README](setup/USERS_SCHEMA_README.md) - Users schema setup guide

### 📋 Project Documentation
- [Base Project Checklist](BASE_PROJECT_CHECKLIST.md) - Feature checklist
- [Project Status Summary](PROJECT_STATUS_SUMMARY.md) - Current implementation status
- [Contributing Guide](CONTRIBUTING.md) - Contribution guidelines
- [Deployment Guide](DEPLOYMENT.md) - Deployment instructions

### 🎯 Master Documentation (`docs/master/`)
- [Phase 1 React Integration Guide](master/PHASE1_REACT_INTEGRATION_GUIDE.md) - **COMPLETE GUIDE: Backend APIs to React Integration**
- [Quick Reference](master/QUICK_REFERENCE.md) - Quick commands and endpoints reference

### 🔐 Security Documentation
- [Security Status](setup/SECURITY_STATUS.md) - Security features status

### 🗄️ SQL Scripts (`scripts/database/`)
All database SQL scripts are located in `scripts/database/`:
- `master-database-setup.sql` - Complete database setup (run this first!)
- `create-users-schema.sql` - Users schema creation
- `add-auth-tokens-table.sql` - Auth tokens table
- `email-verification-queries.sql` - Email verification queries
- `check-tables-exist.sql` - Table verification queries
- `check-email-verification-status.sql` - Email verification status check
- `setup-database.sql` - Database initialization

**Note:** Setup documentation for these scripts is in `docs/setup/`

---

## 🚀 Quick Start

1. **Database Setup:**
   ```bash
   psql -U postgres -d postgres -f scripts/database/master-database-setup.sql
   ```

2. **Read API Docs:**
   - Start with [Quick Testing Guide](api/QUICK_TESTING_GUIDE.md)
   - Then [Complete Auth APIs](api/COMPLETE_AUTH_APIS.md)

3. **Setup Issues?**
   - Check [Setup Documentation](setup/)
   - Troubleshooting guides available

---

**All documentation is now organized!** 📁

