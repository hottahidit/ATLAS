import { Notice } from 'obsidian';

export interface GenerateRequest {
    prompt: string;
    model?: string;
    context?: string;
    system_prompt?: string;
    temperature?: number;
    max_tokens?: number;
}

export interface GenerateResponse {
    response: string;
    model: string;
    done: boolean;
}

export interface HealthResponse {
    status: string;
    ollama_available: boolean;
    ollama_models?: string[];
}

export interface ModelsResponse {
    models: string[];
}

export class APIClient {
    private baseUrl: string;
    private apiKey: string;

    constructor(baseUrl: string, apiKey: string = '') {
        this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
        this.apiKey = apiKey;
    }

    private getHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };
        if (this.apiKey) {
            headers['X-API-Key'] = this.apiKey;
        }
 
        return headers;
    }

    async checkHealth(): Promise<HealthResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/health`, {
                method: 'GET',
                headers: this.getHeaders(),
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Health check failed:', error);
            throw new Error(`Failed to connect to backend: ${error.message}`);
        }
    }

    async listModels(): Promise<string[]> {
        try {
            const response = await fetch(`${this.baseUrl}/models`, {
                method: 'GET',
                headers: this.getHeaders(),
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data: ModelsResponse = await response.json();
            return data.models;
        } catch (error) {
            console.error('Failed to list models:', error);
            throw new Error(`Failed to list models: ${error.message}`);
        }
    }

    async generate(request: GenerateRequest): Promise<string> {
        try {
            const response = await fetch(`${this.baseUrl}/generate`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(request),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }
            const data: GenerateResponse = await response.json();
            return data.response;
        } catch (error) {
            console.error('Generation failed:', error);
            throw new Error(`Generation failed: ${error.message}`);
        }
    }

    async generateStream(
        request: GenerateRequest,
        onChunk: (chunk: string) => void
    ): Promise<void> {
        try {
            const response = await fetch(`${this.baseUrl}/stream`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(request),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }
            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error('No response body');
            }
            const decoder = new TextDecoder();
            
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                const chunk = decoder.decode(value);
                onChunk(chunk);
            }
        } catch (error) {
            console.error('Streaming generation failed:', error);
            throw new Error(`Streaming failed: ${error.message}`);
        }
    }
}
