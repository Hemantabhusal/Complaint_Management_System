#!/bin/bash

echo "Stopping services..."

# Stop Node.js backend
echo "Stopping backend server..."
pkill -f "node server.js"

# Stop frontend dev server (Vite)
echo "Stopping frontend dev server..."
pkill -f "vite"

# Optionally stop MySQL container
echo "Stopping MySQL container..."
docker stop cms-mysql

echo "✅ All services stopped!"
