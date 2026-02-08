"""Pydantic models for request and response validation."""

from pydantic import BaseModel, Field
from typing import Optional, List


class HealthResponse(BaseModel):
    """Health check response model."""

    status: str
    ollama_available: bool
    ollama_models: Optional[List[str]] = None


class ModelInfo(BaseModel):
    """Information about an Ollama model."""

    name: str
    size: Optional[int] = None
    modified_at: Optional[str] = None


class ModelsResponse(BaseModel):
    """Response containing available models."""

    models: List[str]


class GenerateRequest(BaseModel):
    """Request model for text generation."""

    prompt: str = Field(..., description="The prompt to send to the AI")
    model: Optional[str] = Field(
        None, description="Model to use (uses default if not specified)"
    )
    context: Optional[str] = Field(None, description="Additional context to include")
    system_prompt: Optional[str] = Field(None, description="System prompt to use")
    temperature: Optional[float] = Field(
        0.7, ge=0.0, le=2.0, description="Sampling temperature"
    )
    max_tokens: Optional[int] = Field(
        None, ge=1, description="Maximum tokens to generate"
    )


class GenerateResponse(BaseModel):
    """Response model for text generation."""

    response: str
    model: str
    done: bool = True


class ErrorResponse(BaseModel):
    """Error response model."""

    error: str
    detail: Optional[str] = None
