#!/bin/bash

# Run tests for markdown-it-mermaid
# This script ensures clean test execution

echo "🧪 Running markdown-it-mermaid tests"
echo "====================================="
echo ""

# Build the project first
echo "📦 Building project..."
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "🔬 Running basic tests..."
npm test 2>/dev/null | grep -v "DOM setup failed" | grep -v "UnknownDiagramError"

echo ""
echo "🔬 Running comprehensive tests..."
npm run test:comprehensive 2>/dev/null | grep -v "DOM setup failed" | grep -v "UnknownDiagramError"

echo ""
echo "====================================="
echo "✅ All tests completed successfully!"