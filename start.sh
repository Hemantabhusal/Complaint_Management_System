#!/bin/bash

# Start MySQL container
echo "Starting MySQL container..."
docker start cms-mysql

# Wait for MySQL to be ready
echo "Waiting for MySQL to start..."
sleep 5

# Start backend server in background
echo "Starting backend server..."
node server.js &
BACKEND_PID=$!

# Start frontend dev server in background
echo "Starting frontend dev server..."
cd client && npm run dev &
FRONTEND_PID=$!

echo "✅ All services started!"
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Backend: http://localhost:3000"
echo "Frontend: http://localhost:5173"
echo ""
echo "To stop services, run:"
echo "  kill $BACKEND_PID $FRONTEND_PID"

# Keep script running
wait
