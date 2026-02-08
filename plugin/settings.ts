import { App, PluginSettingTab, Setting } from 'obsidian';
import ObsidianAIPlugin from './main';

export interface AIPluginSettings {
    backendUrl: string;
    apiKey: string;
    defaultModel: string;
    temperature: number;
    customPrompts: CustomPrompt[];
}

export interface CustomPrompt {
    name: string;
    prompt: string;
}

export const DEFAULT_SETTINGS: AIPluginSettings = {
    backendUrl: 'http://localhost:8000',
    apiKey: '',
    defaultModel: 'llama2',
    temperature: 0.7,
    customPrompts: [
        {
            name: 'Improve Writing',
            prompt: 'Improve the following text while maintaining its meaning and tone:\n\n{{selection}}'
        },
        {
            name: 'Make Concise',
            prompt: 'Make the following text more concise while retaining all key information:\n\n{{selection}}'
        },
        {
            name: 'Expand',
            prompt: 'Expand on the following text with more details and examples:\n\n{{selection}}'
        }
    ]
};

export class AIPluginSettingTab extends PluginSettingTab {
    plugin: ObsidianAIPlugin;

    constructor(app: App, plugin: ObsidianAIPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: 'A.T.L.A.S. Settings' });
        // Backend URL
        new Setting(containerEl)
            .setName('Backend URL')
            .setDesc('URL of the Python backend server')
            .addText(text => text
                .setPlaceholder('http://localhost:8000')
                .setValue(this.plugin.settings.backendUrl)
                .onChange(async (value) => {
                    this.plugin.settings.backendUrl = value;
                    await this.plugin.saveSettings();
                }));

        // API Key
        new Setting(containerEl)
            .setName('API Key')
            .setDesc('API key for backend authentication (optional)')
            .addText(text => {
                text.setPlaceholder('Leave empty if not required')
                    .setValue(this.plugin.settings.apiKey)
                    .onChange(async (value) => {
                        this.plugin.settings.apiKey = value;
                        await this.plugin.saveSettings();
                    });
                text.inputEl.type = 'password';
            });

        // Default Model
        new Setting(containerEl)
            .setName('Default Model')
            .setDesc('Default Ollama model to use')
            .addText(text => text
                .setPlaceholder('llama2')
                .setValue(this.plugin.settings.defaultModel)
                .onChange(async (value) => {
                    this.plugin.settings.defaultModel = value;
                    await this.plugin.saveSettings();
                }));

        // Temperature
        new Setting(containerEl)
            .setName('Temperature')
            .setDesc('Controls randomness (0.0 = focused, 2.0 = creative)')
            .addSlider(slider => slider
                .setLimits(0, 2, 0.1)
                .setValue(this.plugin.settings.temperature)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.temperature = value;
                    await this.plugin.saveSettings();
                }));

        // Test Connection Button
        new Setting(containerEl)
            .setName('Test Connection')
            .setDesc('Test connection to the backend server')
            .addButton(button => button
                .setButtonText('Test')
                .onClick(async () => {
                    button.setButtonText('Testing...');
                    button.setDisabled(true);
                    
                    try {
                        const response = await fetch(`${this.plugin.settings.backendUrl}/health`);
                        const data = await response.json();
                        
                        if (data.status === 'ok' && data.ollama_available) {
                            button.setButtonText('✓ Connected');
                            setTimeout(() => {
                                button.setButtonText('Test');
                                button.setDisabled(false);
                            }, 2000);
                        } else {
                            button.setButtonText('✗ Ollama not available');
                            setTimeout(() => {
                                button.setButtonText('Test');
                                button.setDisabled(false);
                            }, 2000);
                        }
                    } catch (error) {
                        button.setButtonText('✗ Connection failed');
                        setTimeout(() => {
                            button.setButtonText('Test');
                            button.setDisabled(false);
                        }, 2000);
                    }
                }));

        // Custom Prompts Section
        containerEl.createEl('h3', { text: 'Custom Prompts' });
        containerEl.createEl('p', { 
            text: 'Use {{selection}} to insert selected text, {{note}} for full note content',
            cls: 'setting-item-description'
        });

        this.plugin.settings.customPrompts.forEach((prompt, index) => {
            const setting = new Setting(containerEl)
                .setName(prompt.name)
                .addTextArea(text => {
                    text.setValue(prompt.prompt)
                        .onChange(async (value) => {
                            this.plugin.settings.customPrompts[index].prompt = value;
                            await this.plugin.saveSettings();
                        });
                    text.inputEl.rows = 4;
                    text.inputEl.cols = 50;
                })
                .addExtraButton(button => button
                    .setIcon('trash')
                    .setTooltip('Delete prompt')
                    .onClick(async () => {
                        this.plugin.settings.customPrompts.splice(index, 1);
                        await this.plugin.saveSettings();
                        this.display();
                    }));
        });

        // Add Custom Prompt Button
        new Setting(containerEl)
            .addButton(button => button
                .setButtonText('Add Custom Prompt')
                .setCta()
                .onClick(async () => {
                    this.plugin.settings.customPrompts.push({
                        name: 'New Prompt',
                        prompt: '{{selection}}'
                    });
                    await this.plugin.saveSettings();
                    this.display();
                }));
    }
}
