#!/bin/bash

# Build script for production deployment

echo "Building Node.js + Express application..."

# Install dependencies
echo "Installing dependencies..."
npm ci --only=production

# Run type checking
echo "Running type checking..."
npm run type-check

# Run linting
echo "Running linting..."
npm run lint

# Run tests
echo "Running tests..."
npm test

# Build TypeScript
echo "Building TypeScript..."
npm run build

# Create logs directory
mkdir -p logs

# Set permissions
chmod 755 logs

echo "Build completed successfully!"

