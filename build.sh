#!/bin/bash
set -e

echo "=== Building Dayflow ==="

# Source Rust env
. "$HOME/.cargo/env"

# Build frontend
echo ">> Building frontend..."
cd /root/workspace/frontend
npm run build

# Build backend (release)
echo ">> Building backend (release)..."
cd /root/workspace/backend
cargo build --release

# Restart service
echo ">> Restarting dayflow-backend service..."
systemctl restart dayflow-backend
sleep 1
systemctl is-active dayflow-backend && echo "Service is running!" || echo "Service failed to start!"

echo "=== Build complete ==="
echo "Binary: /root/workspace/backend/target/release/dayflow-backend"
echo "Static: /root/workspace/frontend/dist/"
echo "Server: http://localhost:3000"
