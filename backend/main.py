"""FastAPI backend server for A.T.L.A.S"""

from contextlib import asynccontextmanager
from typing import Optional
import logging

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import uvicorn

from config import get_settings, Settings
from models import HealthResponse, ModelsResponse, GenerateRequest, GenerateResponse
from ollama_client import OllamaClient

# Configure the logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# The global Ollama client
ollama_client: Optional[OllamaClient] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """The lifespan context manager for startup and shutdown events."""

    # Startup
    global ollama_client
    settings = get_settings()
    ollama_client = OllamaClient(host=settings.ollama_host)
    logger.info(f"Server starting on {settings.host}:{settings.port}")
    yield

    # Shutdown
    logger.info("Server shutting down")


# Define the FastAPI app
app = FastAPI(
    title="A.T.L.A.S. Backend",
    description="Backend API for the A.T.L.A.S. plugin, made using Ollama",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def verify_api_key(
    x_api_key: Optional[str] = Header(None), settings: Settings = Depends(get_settings)
) -> bool:
    """Verify API key if configured.
    Args:
        x_api_key: API key from request header
        settings: Application settings

    Returns:
        True if authorized

    Raises:
        HTTPException: If API key is invalid
    """
    # If no API key is configured, then allow all requests
    if not settings.api_key:
        return True

    # If an API key is configured, then verify it
    if x_api_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid API key")

    return True


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint with API information."""
    return {
        "name": "A.T.L.A.S.",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Check server and Ollama status.
    Returns:
        HealthResponse with server and Ollama status
    """
    try:
        ollama_available = ollama_client.is_available()
        models = None
        if ollama_available:
            models = ollama_client.list_models()
        return HealthResponse(
            status="ok",
            ollama_available=ollama_available,
            ollama_models=models,
        )
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return HealthResponse(
            status="error",
            ollama_available=False,
        )


@app.get("/models", response_model=ModelsResponse, tags=["Models"])
async def list_models(authorized: bool = Depends(verify_api_key)):
    """List available Ollama models.
    Returns:
        ModelsResponse with list of available models

    Raises:
        HTTPException: If Ollama is not available
    """
    try:
        if not ollama_client.is_available():
            raise HTTPException(
                status_code=503,
                detail="Ollama is not available. Please check whether Ollama is running.",
            )

        models = ollama_client.list_models()
        return ModelsResponse(models=models)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to list models: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate", response_model=GenerateResponse, tags=["Generation"])
async def generate_text(
    request: GenerateRequest,
    authorized: bool = Depends(verify_api_key),
    settings: Settings = Depends(get_settings),
):
    """Generate AI response for given prompt.
    Args:
        request: Generation request with prompt and parameters
        authorized: Authorization check result
        settings: Application settings
    Returns:
        GenerateResponse with AI-generated text
    Raises:
        HTTPException: If generation fails
    """
    try:
        if not ollama_client.is_available():
            raise HTTPException(
                status_code=503,
                detail="Ollama is not available. Please ensure Ollama is running.",
            )

        # Use the default model if not specified
        model = request.model or settings.default_model
        # Generate a response
        response_text = ollama_client.generate(
            prompt=request.prompt,
            model=model,
            context=request.context,
            system_prompt=request.system_prompt,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
        )
        return GenerateResponse(
            response=response_text,
            model=model,
            done=True,
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/stream", tags=["Generation"])
async def stream_generate(
    request: GenerateRequest,
    authorized: bool = Depends(verify_api_key),
    settings: Settings = Depends(get_settings),
):
    """Generate AI response with streaming.
    Args:
        request: Generation request with prompt and parameters
        authorized: Authorization check result
        settings: Application settings
    Returns:
        StreamingResponse with AI-generated text chunks
    Raises:
        HTTPException: If generation fails
    """
    try:
        if not ollama_client.is_available():
            raise HTTPException(
                status_code=503,
                detail="Ollama is not available. Please ensure Ollama is running.",
            )

        # Use the default model if not specified
        model = request.model or settings.default_model

        # Stream a response
        async def generate():
            try:
                for chunk in ollama_client.generate_stream(
                    prompt=request.prompt,
                    model=model,
                    context=request.context,
                    system_prompt=request.system_prompt,
                    temperature=request.temperature,
                ):
                    yield chunk
            except Exception as e:
                logger.error(f"Streaming failed: {e}")
                yield f"\n\nError: {str(e)}"

        return StreamingResponse(
            generate(),
            media_type="text/event-stream",
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Stream generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=True,
        log_level=settings.log_level.lower(),
    )
