#!/bin/bash

# Deployment script for production

echo "Deploying Node.js + Express application..."

# Set environment
export NODE_ENV=production

# Stop existing processes
echo "Stopping existing processes..."
pm2 stop node-express-proto || true
pm2 delete node-express-proto || true

# Build the application
echo "Building application..."
npm run build

# Start the application
echo "Starting application..."
pm2 start dist/server.js --name node-express-proto --instances max --exec-mode cluster

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup

echo "Deployment completed successfully!"
echo "Application is running on port 3000"

