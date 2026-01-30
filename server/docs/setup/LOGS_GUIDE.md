# Logs Guide - Testing aur Debugging ke liye

## 📁 Logs Location

Logs **`logs/`** folder me save hote hain:

```
logs/
├── combined.log      # Sab logs (info, error, debug, warn)
└── error.log         # Sirf errors
```

---

## 🔍 Logs Kaise Dekhein

### 1. Real-time Logs Dekhne (Terminal me)
Server start karte waqt sab logs console me dikh jaate hain:
```bash
npm run dev
```

### 2. Log Files Direct Dekhne
```bash
# Windows PowerShell
Get-Content logs/combined.log -Tail 50    # Last 50 lines
Get-Content logs/error.log -Tail 50       # Last 50 errors

# CMD
type logs\combined.log | more
type logs\error.log | more
```

### 3. Real-time File Monitoring (Windows)
```powershell
Get-Content logs/combined.log -Wait -Tail 20
```
Ye command file me nayi entries automatically dikhayega.

---

## 📝 Log Types

### 1. **Info Logs** - Normal operations
```
info: Server running on localhost:3000
info: PostgreSQL Connected: localhost:5432/postgres
info: Login successful
```

### 2. **Error Logs** - Errors aur exceptions
```
error: User creation error: Email already exists
error: Database connection failed
error: JWT token verification failed
```

### 3. **Warning Logs** - Warnings
```
warn: Redis is not available
warn: Rate limit exceeded
warn: Invalid token format
```

### 4. **Debug Logs** - Debugging information
```
debug: Query executed: SELECT * FROM users WHERE id = $1
debug: Request received: POST /api/users/login
```

---

## 🧪 Testing ke liye Logs Use Karein

### API Request Testing:
Jab aap Postman se API call karte ho, to logs me ye dikh jayega:

```
info: POST /api/users/login {"username":"test_user"} {"requestId":"abc123"}
info: Login successful {"userId":"uuid-here"}
```

### Database Query Testing:
```
debug: Executed query SELECT * FROM users.users_credentials WHERE username = $1
```

### Error Debugging:
Agar error aaye to:
1. `logs/error.log` check karo
2. Error message aur stack trace dekho
3. Line number se file me jao

### Example Error Log:
```
error: Create account error: {
  "statusCode": 409,
  "message": "Email already exists",
  "code": "23505"
}
```

---

## 🛠️ Custom Logging (Testing ke liye)

### Request Logging:
Har request automatically log hota hai (middleware se):
```
info: Request: POST /api/users/create-account
info: Response: 201 Created
```

### Manual Logging (Code me):
```typescript
import logger from '@/utils/logger';

// Info log
logger.info('User created successfully', { userId: '123' });

// Error log
logger.error('Failed to create user', error);

// Warning log
logger.warn('Rate limit approaching', { count: 95 });

// Debug log
logger.debug('Query params', { page: 1, limit: 10 });
```

---

## 📊 Logs Structure

### Combined Log Format:
```
2024-01-15T10:30:45.123Z info: Server running on localhost:3000 {"service":"node-express-proto"}
2024-01-15T10:30:46.456Z error: Redis connection failed {"code":"ECONNREFUSED"}
2024-01-15T10:31:00.789Z info: POST /api/users/login {"userId":"abc123"}
```

### Error Log Format:
```
2024-01-15T10:32:15.123Z error: Create account error: Email already exists {"statusCode":409,"code":"23505"}
```

---

## 🔧 Log Configuration

### Log Level Change Karne ke liye:
`.env` file me:
```env
LOG_LEVEL=debug    # info, error, warn, debug
```

### Log File Location Change:
`.env` file me:
```env
LOG_FILE=logs/app.log
```

---

## 📋 Testing Scenarios - Logs Check Karne

### 1. **Create Account Test:**
**Test:** Valid data se account create karo
**Logs me dekho:**
- ✅ `info: POST /api/users/create-account`
- ✅ `info: Account created successfully`
- ✅ `debug: Query: INSERT INTO users.users_credentials`

### 2. **Login Test:**
**Test:** Valid credentials se login karo
**Logs me dekho:**
- ✅ `info: POST /api/users/login`
- ✅ `info: Login successful`
- ✅ `debug: Query: SELECT * FROM users.users_credentials`

### 3. **Error Test:**
**Test:** Duplicate email se account create karo
**Logs me dekho:**
- ❌ `error: Create account error: Email already exists`
- ❌ Error code: `23505` (PostgreSQL unique violation)

---

## 🎯 Quick Commands

### Last 50 lines dekho:
```bash
Get-Content logs/combined.log -Tail 50
```

### Specific text search:
```powershell
Select-String -Path logs/combined.log -Pattern "login" | Select-Object -Last 10
```

### Errors count:
```powershell
(Select-String -Path logs/error.log -Pattern "error").Count
```

### Today's logs:
```powershell
Select-String -Path logs/combined.log -Pattern "2024-01-15"
```

---

## 💡 Tips

1. **Testing ke waqt:** `LOG_LEVEL=debug` rakho - sab details dikhengi
2. **Production me:** `LOG_LEVEL=info` rakho - sirf important logs
3. **Error debugging:** Always `error.log` check karo first
4. **Request tracking:** RequestId use karo - same request ke sab logs mil jayenge

---

## 📁 Log Files Size Management

Log files automatically rotate hote hain (winston config se). Agar manually manage karna ho:

```bash
# Old logs delete karo (30 days se purane)
# Automatically handled by winston
```

---

**Testing ke waqt logs bahut helpful hote hain - errors aur requests track karne ke liye!** 🔍



