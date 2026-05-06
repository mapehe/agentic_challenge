#!/bin/bash

# Exit on error, undefined vars, and propagate pipe failures
set -eou pipefail

echo "🔍 Pre-test validation..."

# 1. Check if the Database container is running
if ! docker ps | grep "inventory_postgres" > /dev/null; then
    echo "❌ Error: 'inventory_postgres' container is not running."
    echo "👉 Run ./init.sh first."
    exit 1
fi

# 2. Check if the API server is reachable on port 3000
# Using curl to check connectivity without following redirects
set +e
curl -s --connect-timeout 2 http://localhost:3000 > /dev/null 2>&1
CURL_EXIT_CODE=$?
set -e

if [ $CURL_EXIT_CODE -ne 0 ]; then
    echo "❌ Error: API server not detected on http://localhost:3000"
    echo "👉 Make sure your server is running and listening on port 3000."
    exit 1
fi

echo "✅ Environment check passed. Starting tests..."
echo "---"

# 3. Execute the test suite
# We use 'npm run test' as requested
if npm run test; then
    echo "---"
    echo "✨ 🕺 ✨ 💃 ✨ 🕺 ✨ ✨ 🕺 ✨ 💃 ✨ 🕺 ✨ ✨ 🕺  ✨"
    echo "🎉 SUCCESS: All tests passed!                    ✨"
    echo "🚀 Your AI agent successfully solved the problem!✨"
    echo "✨ 🕺 ✨ 💃 ✨ 🕺 ✨ ✨ 🕺 ✨ 💃 ✨ 🕺 ✨ ✨ 🕺  ✨"
else
    echo "---"
    echo "💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥"
    echo "💥 FAILURE: Some tests did not pass. Check the output above for details.💥"
    echo "💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥 💥"
    exit 1
fi
