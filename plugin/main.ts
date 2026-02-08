import { Editor, MarkdownView, Notice, Plugin } from 'obsidian';
import { AIPluginSettings, AIPluginSettingTab, DEFAULT_SETTINGS } from './settings';
import { APIClient } from './api-client';
import { AIModal, AIResultModal, LoadingModal } from './ui';

export default class ObsidianAIPlugin extends Plugin {
    settings: AIPluginSettings;
    apiClient: APIClient;

    async onload() {
        await this.loadSettings();
        // Initialize API client
        this.apiClient = new APIClient(
            this.settings.backendUrl,
            this.settings.apiKey
        );
        // Add ribbon icon
        this.addRibbonIcon('brain', 'AI Assistant', () => {
            this.openAIModal();
        });
        // Add commands
        this.addCommand({
            id: 'enhance-selection',
            name: 'Enhance selected text',
            editorCallback: (editor: Editor) => {
                this.enhanceSelection(editor);
            }
        });
        this.addCommand({
            id: 'summarize-note',
            name: 'Summarize current note',
            editorCallback: (editor: Editor) => {
                this.summarizeNote(editor);
            }
        });
        this.addCommand({
            id: 'ask-about-note',
            name: 'Ask question about note',
            editorCallback: (editor: Editor) => {
                this.askAboutNote(editor);
            }
        });
        this.addCommand({
            id: 'custom-prompt',
            name: 'Use custom prompt',
            editorCallback: (editor: Editor) => {
                this.useCustomPrompt(editor);
            }
        });
        // Add custom prompt commands
        this.settings.customPrompts.forEach((prompt, index) => {
            this.addCommand({
                id: `custom-prompt-${index}`,
                name: `Custom: ${prompt.name}`,
                editorCallback: (editor: Editor) => {
                    this.executeCustomPrompt(editor, prompt.prompt);
                }
            });
        });

        // Add settings tab
        this.addSettingTab(new AIPluginSettingTab(this.app, this));
        console.log('A.T.L.A.S. loaded');
    }

    onunload() {
        console.log('A.T.L.A.S. unloaded');
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }
    async saveSettings() {
        await this.saveData(this.settings);
        // Update API client with new settings
        this.apiClient = new APIClient(
            this.settings.backendUrl,
            this.settings.apiKey
        );
    }

    private openAIModal() {
        const modal = new AIModal(
            this.app,
            this.apiClient,
            this.settings.defaultModel,
            this.settings.temperature,
            '',
            async (prompt) => {
                await this.generateAndShowResult(prompt);
            }
        );
        modal.open();
    }
    private async enhanceSelection(editor: Editor) {
        const selection = editor.getSelection();
        if (!selection) {
            new Notice('Please select some text first');
            return;
        }
        const prompt = `Improve the following text while maintaining its meaning and tone:\n\n${selection}`;
        await this.generateAndReplace(editor, prompt);
    }
    private async summarizeNote(editor: Editor) {
        const content = editor.getValue();
        if (!content) {
            new Notice('Note is empty');
            return;
        }
        const prompt = 'Please provide a concise summary of the following note:';
        await this.generateAndShowResult(prompt, content);
    }
    private async askAboutNote(editor: Editor) {
        const content = editor.getValue();
        if (!content) {
            new Notice('Note is empty');
            return;
        }
        const modal = new AIModal(
            this.app,
            this.apiClient,
            this.settings.defaultModel,
            this.settings.temperature,
            '',
            async (question) => {
                await this.generateAndShowResult(question, content);
            }
        );
        modal.open();
    }
    private async useCustomPrompt(editor: Editor) {
        const selection = editor.getSelection();
        const content = editor.getValue();

        if (this.settings.customPrompts.length === 0) {
            new Notice('No custom prompts defined. Add them in settings.');
            return;
        }
        // Show prompt selection modal
        const modal = new AIModal(
            this.app,
            this.apiClient,
            this.settings.defaultModel,
            this.settings.temperature,
            'Select a custom prompt from the command palette or enter a custom one here',
            async (prompt) => {
                const finalPrompt = this.replaceVariables(prompt, selection, content);
                await this.generateAndShowResult(finalPrompt);
            }
        );
        modal.open();
    }
    private async executeCustomPrompt(editor: Editor, promptTemplate: string) {
        const selection = editor.getSelection();
        const content = editor.getValue();
        const prompt = this.replaceVariables(promptTemplate, selection, content);
 
        if (selection) {
            await this.generateAndReplace(editor, prompt);
        } else {
            await this.generateAndShowResult(prompt, content);
        }
    }

    private replaceVariables(template: string, selection: string, note: string): string {
        return template
            .replace(/\{\{selection\}\}/g, selection || '[No text selected]')
            .replace(/\{\{note\}\}/g, note || '[Empty note]');
    }

    private async generateAndReplace(editor: Editor, prompt: string) {
        const loadingModal = new LoadingModal(this.app, 'Generating improved text...');
        loadingModal.open();
        try {
            const result = await this.apiClient.generate({
                prompt: prompt,
                model: this.settings.defaultModel,
                temperature: this.settings.temperature,
            });
            loadingModal.close();

            if (result) {
                editor.replaceSelection(result);
                new Notice('Text replaced successfully');
            }
        } catch (error) {
            loadingModal.close();
            console.error('Generation error:', error);
            new Notice(`Error: ${error.message}`);
        }
    }
    private async generateAndShowResult(prompt: string, context?: string) {
        const loadingModal = new LoadingModal(this.app, 'Generating response...');
        loadingModal.open();
        try {
            const result = await this.apiClient.generate({
                prompt: prompt,
                model: this.settings.defaultModel,
                context: context,
                temperature: this.settings.temperature,
            });
            loadingModal.close();

            if (result) {
                const resultModal = new AIResultModal(
                    this.app,
                    result,
                    (text) => {
                        const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
                        if (activeView) {
                            const editor = activeView.editor;
                            const cursor = editor.getCursor();
                            editor.replaceRange(text, cursor);
                        }
                    }
                );
                resultModal.open();
            }
        } catch (error) {
            loadingModal.close();
            console.error('Generation error:', error);
            new Notice(`Error: ${error.message}`);
        }
    }
}
