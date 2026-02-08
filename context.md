# Obsidian AI Plugin with Python Backend & Ollama - Project Plan

## Project Overview
Create a custom Obsidian plugin with a Python backend that integrates Ollama for AI functionality. This ensures full control over the code and avoids relying on third-party plugins.

## Architecture

### System Design
```
Obsidian Plugin (Frontend) ↔️ Python Backend Server ↔️ Ollama (Local)
```

### Three-Tier Architecture:
1. **Obsidian Plugin Layer** - User interface and Obsidian integration
2. **Python Backend Layer** - API server and business logic
3. **Ollama Layer** - AI model inference

---

## Component Details

### 1. Obsidian Plugin (Frontend)

**Technology Stack:**
- TypeScript (required by Obsidian Plugin API)
- Obsidian Plugin API
- HTTP client for backend communication

**Core Features:**
- Command palette integration
- Ribbon icon for quick access
- Settings tab for configuration (backend URL, API key, model selection)
- Modal dialogs for AI interactions
- Status bar indicators

**Key Functionality:**
- Send selected text to AI for enhancement/rewriting
- Summarize current note
- Answer questions based on note content
- Custom prompt templates
- Insert AI responses at cursor position

**Files to Create:**
- `main.ts` - Plugin entry point and core logic
- `settings.ts` - Settings management and storage
- `api-client.ts` - Backend communication layer
- `ui.ts` - Modal and UI components
- `manifest.json` - Plugin metadata
- `package.json` - Dependencies
- `tsconfig.json` - TypeScript configuration
- `styles.css` - Custom styling

---

### 2. Python Backend Server

**Technology Stack:**
- **FastAPI** - Modern async web framework
- **ollama** - Official Ollama Python library
- **uvicorn** - ASGI server
- **python-dotenv** - Environment configuration
- **pydantic** - Data validation (included with FastAPI)
- **httpx** - Async HTTP client (if needed)

**Why FastAPI over Flask:**
- Native async/await support
- Automatic API documentation (Swagger/OpenAPI)
- Built-in data validation with Pydantic
- Better performance for AI workloads
- Type hints throughout

**API Endpoints:**

| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/health` | GET | Check server status | None | `{"status": "ok", "ollama_available": bool}` |
| `/models` | GET | List available Ollama models | None | `{"models": [...]}`|
| `/generate` | POST | Generate AI response | `{"prompt": str, "model": str, "context": str}` | `{"response": str}` |
| `/stream` | POST | Stream AI response | Same as generate | Server-Sent Events stream |

**Files to Create:**
- `main.py` - FastAPI application and routes
- `models.py` - Pydantic models for request/response validation
- `ollama_client.py` - Ollama integration wrapper
- `config.py` - Configuration management
- `requirements.txt` - Python dependencies
- `.env` - Environment variables (backend port, API key, etc.)
- `.env.example` - Template for environment setup

**requirements.txt contents:**
```
fastapi==0.109.0
uvicorn[standard]==0.27.0
ollama==0.1.6
python-dotenv==1.0.0
pydantic==2.5.3
```

---

### 3. Ollama Integration

**Prerequisites:**
- Ollama installed and running locally
- At least one model pulled (e.g., `ollama pull llama2`)

**Recommended Models:**
- `llama2` - General purpose
- `mistral` - Fast and capable
- `codellama` - Code-focused tasks
- `phi` - Lightweight option

**Model Selection:**
- User configurable via plugin settings
- Default model set in backend config
- Ability to switch models per request

---

## File Structure

```
obsidian-ai-plugin/
├── plugin/                          # Obsidian plugin (TypeScript)
│   ├── src/
│   │   ├── main.ts                 # Plugin entry point
│   │   ├── settings.ts             # Settings interface
│   │   ├── api-client.ts           # Backend API client
│   │   └── ui.ts                   # UI components
│   ├── manifest.json               # Plugin metadata
│   ├── package.json                # NPM dependencies
│   ├── tsconfig.json               # TypeScript config
│   └── styles.css                  # Custom styles
│
├── backend/                         # Python backend
│   ├── main.py                     # FastAPI application
│   ├── models.py                   # Pydantic models
│   ├── ollama_client.py            # Ollama wrapper
│   ├── config.py                   # Configuration
│   ├── requirements.txt            # Python dependencies
│   ├── .env                        # Environment variables (gitignored)
│   └── .env.example                # Environment template
│
├── README.md                        # Project documentation
├── .gitignore                       # Git ignore file
└── docs/
    ├── SETUP.md                    # Setup instructions
    └── API.md                      # API documentation
```

---

## Implementation Plan

### Phase 1: Backend Setup (Build First)

**Step 1.1: Environment Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Step 1.2: Create Basic FastAPI Server**
- Initialize FastAPI app
- Create health check endpoint
- Test server runs on http://localhost:8000

**Step 1.3: Implement Ollama Integration**
- Create ollama_client.py wrapper
- Test connection to local Ollama
- Implement model listing
- Implement text generation

**Step 1.4: Build API Endpoints**
- `/health` - Server and Ollama status
- `/models` - List available models
- `/generate` - Generate AI responses
- Optional: `/stream` for streaming responses

**Step 1.5: Configuration & Security**
- Load settings from .env
- Optional API key authentication
- CORS configuration for Obsidian origin
- Error handling and logging

**Step 1.6: Test Backend**
- Test all endpoints with curl or Postman
- Verify Ollama integration works
- Test error cases

---

### Phase 2: Obsidian Plugin Development

**Step 2.1: Plugin Initialization**
```bash
cd plugin
npm init -y
npm install -D typescript @types/node obsidian
```

**Step 2.2: Create Plugin Structure**
- Set up TypeScript configuration
- Create manifest.json with plugin metadata
- Implement basic plugin class extending Plugin

**Step 2.3: Settings Interface**
- Backend URL configuration
- API key (optional)
- Model selection
- Custom prompt templates
- Settings tab UI

**Step 2.4: API Client**
- HTTP client to communicate with Python backend
- Error handling and retry logic
- Request/response type definitions
- Connection testing

**Step 2.5: Command Implementation**
- "Enhance selected text" command
- "Summarize note" command
- "Ask AI about note" command
- "Custom prompt" command

**Step 2.6: UI Components**
- Modal for AI interactions
- Loading indicators
- Error messages
- Result display and insertion

---

### Phase 3: Core Features

**Feature 1: Text Enhancement**
- Select text in editor
- Send to AI with enhancement prompt
- Replace selection with improved version
- Undo capability

**Feature 2: Note Summarization**
- Extract full note content
- Send to AI with summarization prompt
- Display summary in modal
- Option to insert at cursor or append to note

**Feature 3: Q&A with Context**
- User asks question in modal
- Include note content as context
- Display AI answer
- Option to insert answer

**Feature 4: Custom Prompts**
- User-defined prompt templates
- Variable substitution ({{selection}}, {{note}}, etc.)
- Save and manage templates
- Quick access to favorites

---

### Phase 4: Polish & Advanced Features

**Step 4.1: Error Handling**
- Backend connection errors
- Ollama not running
- Model not available
- Timeout handling
- User-friendly error messages

**Step 4.2: UX Improvements**
- Loading states with progress indication
- Cancellation support for long requests
- Keyboard shortcuts
- Status bar integration

**Step 4.3: Configuration Validation**
- Test backend connection on settings save
- Validate model availability
- Clear error messages for misconfigurations

**Step 4.4: Documentation**
- Setup instructions
- Usage guide
- Troubleshooting section
- API documentation

**Step 4.5: Optional Enhancements**
- Streaming responses for real-time feedback
- Conversation history
- Multiple model support per request
- Batch processing
- Template marketplace/sharing

---

## Key Design Decisions

### 1. Why Separate Backend?
- Obsidian plugins must be written in TypeScript/JavaScript
- Python provides better Ollama library support
- Easier to extend with additional AI/ML capabilities
- Keeps plugin code lightweight and focused on UI
- Backend can be shared across multiple tools

### 2. Why FastAPI?
- Modern async/await support for better performance
- Automatic API documentation (visit /docs)
- Built-in request/response validation
- Type safety with Python type hints
- Better suited for AI workloads than Flask

### 3. Security Considerations
- Backend runs on localhost only by default
- Optional API key for additional security
- CORS restricted to Obsidian origin
- No data sent to external servers
- User has full control over all code

### 4. Performance Considerations
- Async operations prevent UI blocking
- Streaming support for long responses
- Model loading cached by Ollama
- Configurable timeout values

---

## Configuration Examples

### Backend .env
```env
# Server Configuration
HOST=127.0.0.1
PORT=8000
API_KEY=your-secret-key-here  # Optional

# Ollama Configuration
OLLAMA_HOST=http://localhost:11434
DEFAULT_MODEL=llama2

# CORS
ALLOWED_ORIGINS=app://obsidian.md,http://localhost

# Logging
LOG_LEVEL=INFO
```

### Plugin Settings (stored by Obsidian)
```json
{
  "backendUrl": "http://localhost:8000",
  "apiKey": "",
  "defaultModel": "llama2",
  "customPrompts": [
    {
      "name": "Improve Writing",
      "prompt": "Improve the following text: {{selection}}"
    }
  ]
}
```

---

## Testing Strategy

### Backend Testing
1. Unit tests for Ollama client
2. Integration tests for API endpoints
3. Manual testing with curl/Postman
4. Error scenario testing

### Plugin Testing
1. Test in Obsidian development mode
2. Test all commands with various inputs
3. Test error handling (backend down, etc.)
4. Test settings persistence

### Integration Testing
1. End-to-end workflow testing
2. Performance testing with large notes
3. Multiple concurrent requests
4. Model switching

---

## Deployment & Distribution

### For Personal Use
1. Backend: Run with `uvicorn main:app --reload`
2. Plugin: Copy to Obsidian plugins folder
3. Enable in Obsidian settings

### For Distribution (Optional)
1. Backend: Package with installer script
2. Plugin: Submit to Obsidian community plugins
3. Documentation: Comprehensive setup guide

---

## Troubleshooting Guide

### Common Issues
1. **Backend won't start**
   - Check Python version (3.8+)
   - Verify all dependencies installed
   - Check port 8000 not in use

2. **Ollama connection fails**
   - Verify Ollama is running (`ollama list`)
   - Check Ollama host in .env
   - Ensure model is downloaded

3. **Plugin can't connect**
   - Verify backend URL in settings
   - Check CORS configuration
   - Test backend /health endpoint

4. **Slow responses**
   - Use smaller/faster models
   - Reduce context size
   - Check system resources

---

## Next Steps for Implementation

When starting implementation, follow this order:

1. **Start with Backend** (easier to test independently)
   - Set up Python environment
   - Install dependencies
   - Create basic FastAPI app
   - Test Ollama connection
   - Build and test all endpoints

2. **Then Build Plugin** (once backend is working)
   - Initialize TypeScript project
   - Create plugin structure
   - Implement settings
   - Build API client
   - Add commands and UI

3. **Integrate & Test** (bring it all together)
   - Test full workflow
   - Handle edge cases
   - Polish UX
   - Document everything

---

## Success Criteria

The project is complete when:
- ✅ Backend runs locally and connects to Ollama
- ✅ Plugin installs and enables in Obsidian
- ✅ User can enhance selected text with AI
- ✅ User can summarize notes
- ✅ User can ask questions about notes
- ✅ Settings are configurable and persistent
- ✅ Errors are handled gracefully
- ✅ Documentation is complete

---

## Resources

### Documentation Links
- [Obsidian Plugin Developer Docs](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Ollama Python Library](https://github.com/ollama/ollama-python)
- [Ollama Documentation](https://github.com/ollama/ollama/blob/main/docs/api.md)

### Example Commands
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

# Plugin Development
cd plugin
npm install
npm run build

# Ollama
ollama pull llama2
ollama list
ollama serve
```

---

**Last Updated:** 2024
**Status:** Ready for implementation
**Priority:** Backend → Plugin → Integration → Polish
