# Database Setup - Complete Guide

## 🎯 Quick Start

### Option 1: Master Setup (Recommended ✅)

**Sab tables ek saath create karega - Ye use karo!**

```bash
psql -U postgres -d postgres -f scripts/master-database-setup.sql
```

**Ya pgAdmin me:**
1. pgAdmin open karo
2. Database → Query Tool
3. `scripts/master-database-setup.sql` open karo
4. Execute

**Ye script:**
- ✅ Schema create karega (`users`)
- ✅ Sab required tables create karega
- ✅ Indexes add karega
- ✅ Triggers setup karega
- ✅ Permissions grant karega
- ✅ Verification check karega

---

### Option 2: Individual Files (If Needed)

Agar sirf specific tables chahiye:

```bash
# Step 1: Core tables (users_credentials, users_account_info, users_logging_details)
psql -U postgres -d postgres -f scripts/create-users-schema.sql

# Step 2: Auth token tables (user_tokens, refresh_tokens)
psql -U postgres -d postgres -f scripts/add-auth-tokens-table.sql
```

---

## 📋 Tables Created

Master script ye sab tables create karega:

1. **`users.users_credentials`** - Username, password, email
2. **`users.users_account_info`** - Profile information
3. **`users.users_logging_details`** - Login sessions
4. **`users.user_tokens`** - Email verification & password reset tokens ⭐
5. **`users.refresh_tokens`** - Refresh token management

---

## 🔍 Check if Tables Exist

### Quick Check:

```bash
psql -U postgres -d postgres -f scripts/check-tables-exist.sql
```

### Manual Check:

```sql
-- PostgreSQL me run karo
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'users' 
ORDER BY table_name;
```

**Expected Output:**
```
       table_name        
------------------------
 refresh_tokens
 user_tokens            ← Email verification ke liye ye chahiye!
 users_account_info
 users_credentials
 users_logging_details
```

---

## ⚠️ Important Notes

1. **Safe to Run Multiple Times:** Master script uses `CREATE TABLE IF NOT EXISTS`, so multiple runs are safe
2. **user_tokens Table:** Email verification ke liye ye table zaroori hai
3. **Schema:** Sab tables `users` schema me create hote hain
4. **Permissions:** Script automatically `postgres` user ko permissions deti hai

---

## 🐛 Troubleshooting

### Error: "schema users does not exist"
**Solution:** Master script automatically schema create karega. Phir se run karo.

### Error: "relation already exists"
**Solution:** Ye normal hai - script uses `IF NOT EXISTS`. Ignore karo.

### Error: "permission denied"
**Solution:** `postgres` user se run karo ya superuser privileges check karo.

### Tables Missing After Running Script?
**Solution:** 
1. Check logs for errors
2. Manually verify:
   ```sql
   SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'users';
   ```
   Should return 5

---

## 📝 Verification Commands

### Check All Tables:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'users';
```

### Check Specific Table (user_tokens):
```sql
SELECT EXISTS (
    SELECT 1 
    FROM information_schema.tables 
    WHERE table_schema = 'users' 
    AND table_name = 'user_tokens'
);
```

### Check Table Structure:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'users' 
AND table_name = 'user_tokens';
```

---

## ✅ Setup Complete Checklist

After running master script, verify:

- [ ] `users` schema exists
- [ ] `users.users_credentials` table exists
- [ ] `users.users_account_info` table exists
- [ ] `users.users_logging_details` table exists
- [ ] `users.user_tokens` table exists ⭐
- [ ] `users.refresh_tokens` table exists
- [ ] Indexes created (check with `\d users.user_tokens`)
- [ ] Foreign keys working (can insert test data)

---

## 🔄 Re-running Setup

**Safe to run multiple times!** Script uses:
- `CREATE SCHEMA IF NOT EXISTS`
- `CREATE TABLE IF NOT EXISTS`
- `CREATE INDEX IF NOT EXISTS`

No duplicates will be created.

---

## 📚 Related Files

- `scripts/master-database-setup.sql` - **Main setup file (USE THIS!)**
- `scripts/create-users-schema.sql` - Core tables only
- `scripts/add-auth-tokens-table.sql` - Token tables only
- `scripts/check-tables-exist.sql` - Verification queries
- `scripts/email-verification-queries.sql` - Testing queries

---

**Quick Command:**
```bash
psql -U postgres -d postgres -f scripts/master-database-setup.sql
```

**That's it! Sab tables create ho jayenge.** 🎉

