# Nodemon Troubleshooting Guide

## ✅ Fixed Configuration

`nodemon.json` me ye changes kiye gaye hain:

1. **Delay Added:** 1000ms - Multiple file changes par quick restart prevent karta hai
2. **Verbose Mode:** Better debugging ke liye
3. **Better Ignore:** Test files, logs, dist folders ignore hote hain
4. **Restart Command:** Terminal me `rs` type karke manually restart kar sakte ho

---

## 🚀 Usage

### Normal Start:
```bash
npm run dev
```

### Manual Restart (During Development):
Terminal me type karo:
```
rs
```

### Check if Nodemon is Running:
```bash
# Process check (Windows)
tasklist | findstr node

# Process check (Mac/Linux)
ps aux | grep node
```

---

## 🔧 Common Issues & Solutions

### Issue 1: Server Restart Nahi Hota

**Solution 1: Delay Increase Karein**
`nodemon.json` me:
```json
"delay": 2000
```

**Solution 2: Legacy Watch Enable Karein**
```json
"legacyWatch": true
```

**Solution 3: Manual Restart**
Terminal me `rs` type karein

---

### Issue 2: Multiple Restarts (Too Fast)

**Solution:** Delay already added hai (1000ms). Agar zyada problem ho to:
```json
"delay": 2000
```

---

### Issue 3: File Change Detect Nahi Hota

**Check:**
1. File `src/` folder me hai?
2. Extension `.ts`, `.js`, ya `.json` hai?
3. File ignored list me to nahi hai?

**Solution:**
```bash
# Verbose mode se check karein
nodemon --verbose
```

---

### Issue 4: Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Ya simply port change karein .env me
PORT=3001
```

---

### Issue 5: Database Connection Errors on Restart

**Cause:** Database connection properly close nahi ho rahi

**Solution:** Already handled in `server.ts` with graceful shutdown.

---

### Issue 6: TypeScript Errors Blocking Restart

**Solution:** Errors fix karein, ya temporary:
```json
// nodemon.json
"exec": "ts-node --transpile-only -r tsconfig-paths/register src/server.ts"
```

**Note:** Production me use mat karna - sirf development me.

---

## 📋 Nodemon Configuration Explained

```json
{
  "watch": ["src"],              // Sirf src folder watch karega
  "ext": "ts,js,json",           // Ye extensions detect karega
  "ignore": [...],               // Ye files ignore honge
  "exec": "...",                 // Server start command
  "delay": 1000,                 // 1 second delay before restart
  "verbose": true,               // Detailed logs
  "restartable": "rs",           // Terminal me 'rs' se restart
  "legacyWatch": false           // Modern watch mode
}
```

---

## 🔄 Alternative: Direct ts-node (If Nodemon Fails)

**Create new script in `package.json`:**
```json
"dev:direct": "ts-node -r tsconfig-paths/register src/server.ts"
```

**Usage:**
```bash
npm run dev:direct
```

**Note:** Auto-reload nahi hoga - manually restart karna padega.

---

## 🔄 Alternative: Using tsx (Faster)

**Install:**
```bash
npm install -D tsx
```

**Update `nodemon.json`:**
```json
{
  "exec": "tsx src/server.ts"
}
```

**Benefits:** Faster compilation, better TypeScript support

---

## ✅ Verification Checklist

After fixing, check:

- [ ] `npm run dev` starts server
- [ ] File change pe automatically restart hota hai
- [ ] Terminal me verbose logs dikhte hain
- [ ] `rs` command se manual restart hota hai
- [ ] No port conflicts
- [ ] Database connection stable hai

---

## 🐛 Debug Mode

**Enable debug logging:**
```bash
DEBUG=* npm run dev
```

**Ya specific:**
```bash
DEBUG=nodemon:* npm run dev
```

---

## 💡 Pro Tips

1. **Slow Restart:** Agar restart slow hai, to `delay` kam karein (500ms)
2. **Fast Restart:** Agar restart bahut fast hai, to `delay` badhayein (2000ms)
3. **Watch Specific Files:** Sirf specific files watch karna ho to:
   ```json
   "watch": ["src/controllers", "src/routes"]
   ```
4. **Ignore Build Errors:** Temporary testing ke liye `--transpile-only` use karein

---

**Agar phir bhi problem ho, to:**
1. Check terminal logs
2. Verify nodemon version: `npx nodemon --version`
3. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
4. Check TypeScript errors: `npm run type-check`

