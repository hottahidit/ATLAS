A.T.L.A.S. – Automated Task, Learning & Archive System
--- 
A.T.L.A.S is an obsidian plugin that reads your notes, summarises them for you and talks to you, answering your questions and searching online if needed. It has the capability to create new files and write in them or execute tasks, like making flashcards based off information from files. It is a tool to help you navigate your vault.

# Installation
--- 
Unfortunately, this tool is still in development, so be careful! 
```
#Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from template
cp .env.example .env

# Edit .env if needed (optional)
nano .env
```
Then, start it:
```
# Make sure you're in the backend directory with venv activated
python main.py

# Or use uvicorn directly:
uvicorn main:app --reload
```
Install the plugin:
```
# Navigate to the plugin directory
cd plugin 

# Install dependencies
npm install 

# Build the Plugin 
npm run build
```
Finally, add the plugin to obsidian:
Create a new folder in your Obsidian vault's .obsidian/plugins/ directory called ATLAS
Copy these files from the plugin directory to that folder:
main.js
manifest.json
styles.css

# Usage
---
CTRL+P -> Search for the name of the folder you made(should be ATLAS)
