// Options page script for managing API provider and key

// Provider configurations with API key links
const PROVIDER_LINKS = {
  openai: 'https://platform.openai.com/api-keys',
  anthropic: 'https://console.anthropic.com/settings/keys',
  google: 'https://makersuite.google.com/app/apikey',
  openrouter: 'https://openrouter.ai/keys',
  together: 'https://api.together.xyz/settings/api-keys'
};

const PROVIDER_HELP = {
  openai: 'Select your preferred language model provider',
  anthropic: 'Anthropic provides Claude models with excellent reasoning capabilities',
  google: 'Google Gemini models offer fast and efficient text generation',
  openrouter: 'OpenRouter provides access to multiple models from different providers',
  together: 'Together AI offers open-source models like Llama and Mixtral'
};

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('settingsForm');
  const providerSelect = document.getElementById('provider');
  const modelSelect = document.getElementById('model');
  const apiKeyInput = document.getElementById('apiKey');
  const statusDiv = document.getElementById('status');
  const toggleVisibilityBtn = document.getElementById('toggleVisibility');
  const apiKeyLink = document.getElementById('apiKeyLink');
  const apiKeyHelp = document.getElementById('apiKeyHelp');
  const providerHelp = document.getElementById('providerHelp');
  let isVisible = false;

  // Load saved settings
  chrome.storage.sync.get(['llmProvider', 'llmModel', 'apiKey'], (result) => {
    if (result.llmProvider) {
      providerSelect.value = result.llmProvider;
    }
    // Backward compatibility: check for old openaiApiKey
    if (result.apiKey) {
      apiKeyInput.value = result.apiKey;
    } else if (result.openaiApiKey) {
      apiKeyInput.value = result.openaiApiKey;
      // Migrate to new format
      chrome.storage.sync.set({ 
        llmProvider: 'openai',
        apiKey: result.openaiApiKey
      });
    }
    updateModels();
    if (result.llmModel) {
      modelSelect.value = result.llmModel;
    }
    updateProviderInfo();
  });

  // Update models when provider changes
  providerSelect.addEventListener('change', () => {
    updateModels();
    updateProviderInfo();
  });

  // Toggle password visibility
  toggleVisibilityBtn.addEventListener('click', () => {
    isVisible = !isVisible;
    apiKeyInput.type = isVisible ? 'text' : 'password';
    toggleVisibilityBtn.textContent = isVisible ? 'Hide' : 'Show';
  });

  // Save settings
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const provider = providerSelect.value;
    const model = modelSelect.value;
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }

    // Basic validation based on provider
    const validation = validateApiKey(provider, apiKey);
    if (!validation.valid) {
      showStatus(validation.message, 'error');
      if (!validation.allowSave) return;
    }

    chrome.storage.sync.set({ 
      llmProvider: provider,
      llmModel: model,
      apiKey: apiKey
    }, () => {
      if (chrome.runtime.lastError) {
        showStatus('Error saving settings: ' + chrome.runtime.lastError.message, 'error');
      } else {
        showStatus('Settings saved successfully!', 'success');
      }
    });
  });

  function updateModels() {
    const provider = providerSelect.value;
    const providerConfig = API_PROVIDERS[provider];
    
    if (!providerConfig) return;

    // Clear existing options
    modelSelect.innerHTML = '';
    
    // Add model options
    providerConfig.models.forEach(model => {
      const option = document.createElement('option');
      option.value = model.id;
      option.textContent = model.name;
      modelSelect.appendChild(option);
    });

    // Set default model
    modelSelect.value = providerConfig.defaultModel;
  }

  function updateProviderInfo() {
    const provider = providerSelect.value;
    const link = PROVIDER_LINKS[provider];
    const help = PROVIDER_HELP[provider] || PROVIDER_HELP.openai;

    if (apiKeyLink && link) {
      apiKeyLink.href = link;
      apiKeyLink.textContent = `Get your ${API_PROVIDERS[provider]?.name || provider} API key`;
    }

    if (providerHelp) {
      providerHelp.textContent = help;
    }

    // Update placeholder
    const placeholder = provider === 'openai' ? 'sk-...' : 'Enter your API key...';
    apiKeyInput.placeholder = placeholder;
  }

  function validateApiKey(provider, apiKey) {
    switch (provider) {
      case 'openai':
        if (!apiKey.startsWith('sk-')) {
          return {
            valid: false,
            allowSave: true,
            message: 'Warning: OpenAI API key should start with "sk-". Please verify your key.'
          };
        }
        break;
      case 'anthropic':
        if (!apiKey.startsWith('sk-ant-')) {
          return {
            valid: false,
            allowSave: true,
            message: 'Warning: Anthropic API key should start with "sk-ant-". Please verify your key.'
          };
        }
        break;
      case 'google':
        // Google API keys don't have a standard prefix
        break;
      case 'openrouter':
        if (!apiKey.startsWith('sk-or-')) {
          return {
            valid: false,
            allowSave: true,
            message: 'Warning: OpenRouter API key should start with "sk-or-". Please verify your key.'
          };
        }
        break;
    }
    return { valid: true };
  }

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';

    if (type === 'success') {
      setTimeout(() => {
        statusDiv.style.display = 'none';
      }, 3000);
    }
  }
});
