"""Ollama client wrapper for AI model integration."""

from typing import List, Optional, Dict, Any
from ollama import Client
import logging

logger = logging.getLogger(__name__)


class OllamaClient:
    """Wrapper for Ollama API client."""

    def __init__(self, host: str = "http://localhost:11434"):
        """Initialize Ollama client.
        Args:
            host: Ollama server URL
        """
        self.host = host
        self.client = Client(host=host)
        logger.info(f"Initialized Ollama client with host: {host}")

    def is_available(self) -> bool:
        """Check if Ollama server is available.
        Returns:
            True if server is reachable, False otherwise
        """
        try:
            self.client.list()
            return True
        except Exception as e:
            logger.error(f"Ollama not available: {e}")
            return False

    def list_models(self) -> List[str]:
        """List available models.
        Returns:
            List of model names
        """
        try:
            response = self.client.list()
            models = [model["name"] for model in response.get("models", [])]
            logger.info(f"Found {len(models)} models: {models}")
            return models
        except Exception as e:
            logger.error(f"Failed to list models: {e}")
            return []

    def generate(
        self,
        prompt: str,
        model: str = "llama2",
        context: Optional[str] = None,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> str:
        """Generate text using Ollama.
        Args:
            prompt: The user prompt
            model: Model name to use
            context: Additional context to include
            system_prompt: System prompt for model behavior
            temperature: Sampling temperature
            max_tokens: Maximum tokens to generate
        Returns:
            Generated text response
        Raises:
            Exception: If generation fails
        """
        try:
            # Build the full prompt
            full_prompt = prompt
            if context:
                full_prompt = f"Context:\n{context}\n\nPrompt:\n{prompt}"

            # Prepare options
            options: Dict[str, Any] = {
                "temperature": temperature,
            }
            if max_tokens:
                options["num_predict"] = max_tokens

            # Generate a response
            logger.info(
                f"Generating with model {model}, prompt length: {len(full_prompt)}"
            )

            response = self.client.generate(
                model=model,
                prompt=full_prompt,
                system=system_prompt,
                options=options,
            )

            result = response.get("response", "")
            logger.info(f"Generated response length: {len(result)}")
            return result

        except Exception as e:
            logger.error(f"Generation failed: {e}")
            raise

    def generate_stream(
        self,
        prompt: str,
        model: str = "llama2",
        context: Optional[str] = None,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
    ):
        """Generate text with streaming response.
        Args:
            prompt: The user prompt
            model: Model name to use
            context: Additional context to include
            system_prompt: System prompt for model behavior
            temperature: Sampling temperature
        Yields:
            Chunks of generated text
        """
        try:
            # Build the full prompt
            full_prompt = prompt
            if context:
                full_prompt = f"Context:\n{context}\n\nPrompt:\n{prompt}"

            logger.info(f"Streaming generation with model {model}")

            stream = self.client.generate(
                model=model,
                prompt=full_prompt,
                system=system_prompt,
                options={"temperature": temperature},
                stream=True,
            )

            for chunk in stream:
                if chunk.get("response"):
                    yield chunk["response"]

        except Exception as e:
            logger.error(f"Streaming generation failed: {e}")
            raise
