#!/bin/bash
# Simple script to run the signaling server

cd "$(dirname "$0")"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Build TypeScript
echo "Building..."
npm run build

# Get local IP address
LOCAL_IP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1 || echo "localhost")

echo ""
echo "======================================"
echo "Signaling Server Starting"
echo "======================================"
echo ""
echo "Server will run on:"
echo "  ws://localhost:8080"
echo "  ws://${LOCAL_IP}:8080"
echo ""
echo "Share this IP with other machines: ${LOCAL_IP}"
echo ""
echo "Press Ctrl+C to stop the server"
echo "======================================"
echo ""

# Run the server
node dist/signaling-server.js
