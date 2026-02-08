import { App, Modal, Setting, TextAreaComponent } from 'obsidian';
import { APIClient } from './api-client';

export class AIModal extends Modal {
    private apiClient: APIClient;
    private model: string;
    private temperature: number;
    private onSubmit: (prompt: string) => void;
    private promptInput: TextAreaComponent;
    private initialPrompt: string;

    constructor(
        app: App,
        apiClient: APIClient,
        model: string,
        temperature: number,
        initialPrompt: string = '',
        onSubmit: (prompt: string) => void
    ) {
        super(app);
        this.apiClient = apiClient;
        this.model = model;
        this.temperature = temperature;
        this.initialPrompt = initialPrompt;
        this.onSubmit = onSubmit;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.createEl('h2', { text: 'AI Assistant' });

        // Prompt input
        new Setting(contentEl)
            .setName('Prompt')
            .setDesc('Enter your prompt for the AI')
            .addTextArea(text => {
                this.promptInput = text;
                text.setValue(this.initialPrompt)
                    .setPlaceholder('What would you like the AI to do?');
                text.inputEl.rows = 6;
                text.inputEl.cols = 50;
                text.inputEl.focus();
            });

        // Buttons
        const buttonContainer = contentEl.createDiv({ cls: 'modal-button-container' });
        buttonContainer.createEl('button', { text: 'Cancel' })
            .addEventListener('click', () => {
                this.close();
            });
        buttonContainer.createEl('button', { text: 'Generate', cls: 'mod-cta' })
            .addEventListener('click', () => {
                const prompt = this.promptInput.getValue();
                if (prompt) {
                    this.onSubmit(prompt);
                    this.close();
                }
            });
    }
    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

export class AIResultModal extends Modal {
    private result: string;
    private onInsert: (result: string) => void;
    constructor(
        app: App,
        result: string,
        onInsert: (result: string) => void
    ) {
        super(app);
        this.result = result;
        this.onInsert = onInsert;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.createEl('h2', { text: 'AI Response' });

        // Result display
        const resultContainer = contentEl.createDiv({ cls: 'ai-result-container' });
        const resultEl = resultContainer.createEl('pre', { 
            text: this.result,
            cls: 'ai-result-text'
        });
        resultEl.style.whiteSpace = 'pre-wrap';
        resultEl.style.padding = '10px';
        resultEl.style.border = '1px solid var(--background-modifier-border)';
        resultEl.style.borderRadius = '5px';
        resultEl.style.maxHeight = '400px';
        resultEl.style.overflowY = 'auto';

        // Buttons
        const buttonContainer = contentEl.createDiv({ cls: 'modal-button-container' });
        buttonContainer.createEl('button', { text: 'Copy' })
            .addEventListener('click', () => {
                navigator.clipboard.writeText(this.result);
                this.close();
            });
        buttonContainer.createEl('button', { text: 'Insert', cls: 'mod-cta' })
            .addEventListener('click', () => {
                this.onInsert(this.result);
                this.close();
            });
        buttonContainer.createEl('button', { text: 'Close' })
            .addEventListener('click', () => {
                this.close();
            });
    }
    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

export class LoadingModal extends Modal {
    private message: string;
    private isCancelled: boolean = false;
    private onCancel?: () => void;

    constructor(app: App, message: string = 'Generating...', onCancel?: () => void) {
        super(app);
        this.message = message;
        this.onCancel = onCancel;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.createEl('h2', { text: 'AI Assistant' });

        const loadingContainer = contentEl.createDiv({ cls: 'ai-loading-container' });
        loadingContainer.createEl('p', { text: this.message });
        // Simple loading animation
        const spinner = loadingContainer.createEl('div', { cls: 'ai-loading-spinner' });
        spinner.style.textAlign = 'center';
        spinner.style.fontSize = '24px';
        spinner.style.margin = '20px 0';
        spinner.textContent = '⏳';
        // Cancel button if callback provided
        if (this.onCancel) {
            const buttonContainer = contentEl.createDiv({ cls: 'modal-button-container' });
            buttonContainer.createEl('button', { text: 'Cancel' })
                .addEventListener('click', () => {
                    this.isCancelled = true;
                    if (this.onCancel) {
                        this.onCancel();
                    }
                    this.close();
                });
        }
    }

    getCancelled(): boolean {
        return this.isCancelled;
    }
    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}
