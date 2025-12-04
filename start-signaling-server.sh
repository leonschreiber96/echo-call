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

# Get local IP address (try multiple interfaces)
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || echo "Could not detect IP")

echo ""
echo "======================================"
echo "Signaling Server Starting"
echo "======================================"
echo ""
echo "Server will run on:"
echo "  Local:   ws://localhost:8080"
echo "  Network: ws://${LOCAL_IP}:8080"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Share this with other machines:"
echo "  ws://${LOCAL_IP}:8080"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop the server"
echo "======================================"
echo ""

# Run the server
node dist/signaling-server.js
