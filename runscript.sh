#!/bin/bash

# Startup script for A.T.L.A.S backend

echo "🚀 Starting Obsidian AI Plugin Backend..."
echo ""

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags >/dev/null 2>&1; then
  echo "⚠️  Warning: Ollama doesn't appear to be running"
  echo "   Please start Ollama with: ollama serve"
  echo ""
  read -p "Press Enter to continue anyway or Ctrl+C to exit..."
fi

# Check if the virtual environment exists
if [ ! -d ".ATLAS" ]; then
  echo "📦 Creating virtual environment..."
  python3 -m venv .ATLAS
fi

# Activate the virtual environment
echo "🔧 Activating virtual environment..."
source .ATLAS/bin/activate

# Install/upgrade dependencies
echo "📥 Installing dependencies..."
pip install -q --upgrade pip
pip install -q -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
  echo "⚙️  Creating .env file from template..."
  cp .env.example .env
  echo "   Please edit .env if you need to change default settings"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "🌐 Starting backend server..."
echo "   Backend will be available at: http://localhost:8000"
echo "   API docs available at: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
python main.py
