# Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- MongoDB 5.0+
- Redis 6.0+
- PM2 (for production)
- Docker (optional)

## Environment Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd node-express-proto
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
cp env.example .env
```

Update `.env` file with your configuration:
```bash
# Database
MONGODB_URI=mongodb://localhost:27017/node-express-proto
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Server
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

## Development Deployment

### 1. Start Development Server
```bash
npm run dev
```

### 2. Run Database Migrations
```bash
npm run migrate
```

### 3. Seed Database (Optional)
```bash
npm run seed
```

## Production Deployment

### 1. Build Application
```bash
npm run build
```

### 2. Start Production Server
```bash
npm start
```

### 3. Using PM2 (Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start dist/server.js --name node-express-proto

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
```

## Docker Deployment

### 1. Build Docker Image
```bash
docker build -t node-express-proto .
```

### 2. Run with Docker Compose
```bash
docker-compose up -d
```

### 3. Environment Variables for Docker
Create `.env.production`:
```bash
MONGODB_URI=mongodb://mongodb:27017/node-express-proto
REDIS_HOST=redis
REDIS_PORT=6379
NODE_ENV=production
```

## Kubernetes Deployment

### 1. Apply Kubernetes Manifests
```bash
kubectl apply -f k8s/
```

### 2. Check Deployment Status
```bash
kubectl get pods
kubectl get services
```

### 3. Access Application
```bash
kubectl port-forward service/node-express-proto 3000:3000
```

## Database Setup

### MongoDB
```bash
# Start MongoDB
mongod --dbpath /path/to/your/db

# Create database
use node-express-proto

# Create user
db.createUser({
  user: "app-user",
  pwd: "app-password",
  roles: ["readWrite"]
})
```

### Redis
```bash
# Start Redis
redis-server

# Test connection
redis-cli ping
```

## SSL/HTTPS Setup

### 1. Obtain SSL Certificate
```bash
# Using Let's Encrypt
certbot certonly --standalone -d your-domain.com
```

### 2. Configure Nginx
```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Monitoring Setup

### 1. Install Monitoring Tools
```bash
# Install Prometheus
wget https://github.com/prometheus/prometheus/releases/download/v2.40.0/prometheus-2.40.0.linux-amd64.tar.gz

# Install Grafana
wget https://dl.grafana.com/oss/release/grafana-9.3.0.linux-amd64.tar.gz
```

### 2. Configure Monitoring
```bash
# Copy monitoring configuration
cp monitoring/prometheus.yml /etc/prometheus/
cp -r monitoring/grafana/ /etc/grafana/
```

### 3. Start Monitoring Services
```bash
# Start Prometheus
./prometheus --config.file=/etc/prometheus/prometheus.yml

# Start Grafana
./grafana-server --config=/etc/grafana/grafana.ini
```

## Backup Strategy

### 1. Database Backup
```bash
# MongoDB backup
mongodump --db node-express-proto --out /backup/$(date +%Y%m%d)

# Redis backup
redis-cli BGSAVE
cp /var/lib/redis/dump.rdb /backup/redis-$(date +%Y%m%d).rdb
```

### 2. Automated Backup Script
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/$DATE"

mkdir -p $BACKUP_DIR

# MongoDB backup
mongodump --db node-express-proto --out $BACKUP_DIR/mongodb

# Redis backup
redis-cli BGSAVE
cp /var/lib/redis/dump.rdb $BACKUP_DIR/redis.rdb

# Compress backup
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR
rm -rf $BACKUP_DIR

# Upload to cloud storage (optional)
# aws s3 cp $BACKUP_DIR.tar.gz s3://your-backup-bucket/
```

## Health Checks

### 1. Application Health
```bash
curl http://localhost:3000/api/v1/health
```

### 2. Database Health
```bash
# MongoDB
mongosh --eval "db.adminCommand('ping')"

# Redis
redis-cli ping
```

### 3. Monitoring Endpoints
- Health: `GET /api/v1/health`
- Metrics: `GET /metrics` (if enabled)
- Status: `GET /status`

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port 3000
   lsof -i :3000
   
   # Kill process
   kill -9 <PID>
   ```

2. **Database Connection Failed**
   ```bash
   # Check MongoDB status
   systemctl status mongod
   
   # Check Redis status
   systemctl status redis
   ```

3. **Memory Issues**
   ```bash
   # Check memory usage
   free -h
   
   # Check Node.js memory
   pm2 monit
   ```

### Logs

1. **Application Logs**
   ```bash
   # PM2 logs
   pm2 logs node-express-proto
   
   # File logs
   tail -f logs/combined.log
   ```

2. **System Logs**
   ```bash
   # System logs
   journalctl -u node-express-proto
   
   # Nginx logs
   tail -f /var/log/nginx/access.log
   ```

## Security Checklist

- [ ] Environment variables secured
- [ ] Database authentication enabled
- [ ] SSL/HTTPS configured
- [ ] Firewall rules configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Security headers enabled
- [ ] Input validation implemented
- [ ] Authentication required for protected routes
- [ ] Error messages don't expose sensitive information

## Performance Optimization

- [ ] Database indexes created
- [ ] Redis caching implemented
- [ ] Response compression enabled
- [ ] Connection pooling configured
- [ ] PM2 cluster mode enabled
- [ ] CDN configured for static assets
- [ ] Database query optimization
- [ ] Memory usage monitoring

