// API Provider configurations
// Defines available LLM providers and their API endpoints

const API_PROVIDERS = {
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    authHeader: 'Authorization',
    authPrefix: 'Bearer',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { id: 'gpt-4', name: 'GPT-4' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
    ],
    defaultModel: 'gpt-3.5-turbo',
    requestFormat: 'openai',
    responsePath: 'choices[0].message.content'
  },
  anthropic: {
    name: 'Anthropic Claude',
    baseUrl: 'https://api.anthropic.com/v1/messages',
    authHeader: 'x-api-key',
    authPrefix: '',
    models: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' }
    ],
    defaultModel: 'claude-3-5-sonnet-20241022',
    requestFormat: 'anthropic',
    responsePath: 'content[0].text',
    requiresVersion: true
  },
  google: {
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    authHeader: null, // Uses query parameter
    authPrefix: '',
    models: [
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' },
      { id: 'gemini-pro', name: 'Gemini Pro' }
    ],
    defaultModel: 'gemini-1.5-flash',
    requestFormat: 'google',
    responsePath: 'candidates[0].content.parts[0].text'
  },
  openrouter: {
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    authHeader: 'Authorization',
    authPrefix: 'Bearer',
    models: [
      { id: 'openai/gpt-4o', name: 'OpenAI GPT-4o' },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Anthropic Claude 3.5 Sonnet' },
      { id: 'google/gemini-pro-1.5', name: 'Google Gemini Pro 1.5' },
      { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Meta Llama 3.1 70B' },
      { id: 'mistralai/mistral-large', name: 'Mistral Large' },
      { id: 'openai/gpt-3.5-turbo', name: 'OpenAI GPT-3.5 Turbo' }
    ],
    defaultModel: 'openai/gpt-3.5-turbo',
    requestFormat: 'openai',
    responsePath: 'choices[0].message.content',
    requiresHttpReferer: true
  },
  together: {
    name: 'Together AI',
    baseUrl: 'https://api.together.xyz/v1/chat/completions',
    authHeader: 'Authorization',
    authPrefix: 'Bearer',
    models: [
      { id: 'meta-llama/Llama-3-70b-chat-hf', name: 'Llama 3 70B' },
      { id: 'mistralai/Mixtral-8x7B-Instruct-v0.1', name: 'Mixtral 8x7B' },
      { id: 'meta-llama/Llama-3-8b-chat-hf', name: 'Llama 3 8B' }
    ],
    defaultModel: 'meta-llama/Llama-3-8b-chat-hf',
    requestFormat: 'openai',
    responsePath: 'choices[0].message.content'
  }
};

/**
 * Get provider configuration
 */
function getProvider(providerId) {
  return API_PROVIDERS[providerId] || API_PROVIDERS.openai;
}

/**
 * Build API request for a provider
 */
function buildApiRequest(providerId, apiKey, model, messages, options = {}) {
  const provider = getProvider(providerId);
  const { temperature = 0.3, max_tokens = 500 } = options;

  switch (provider.requestFormat) {
    case 'openai':
      return {
        url: provider.baseUrl,
        headers: {
          'Content-Type': 'application/json',
          [provider.authHeader]: provider.authPrefix 
            ? `${provider.authPrefix} ${apiKey}` 
            : apiKey
        },
        body: {
          model: model || provider.defaultModel,
          messages: messages,
          temperature: temperature,
          max_tokens: max_tokens
        }
      };

    case 'anthropic':
      return {
        url: provider.baseUrl,
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          [provider.authHeader]: apiKey
        },
        body: {
          model: model || provider.defaultModel,
          max_tokens: max_tokens,
          messages: messages.map(msg => ({
            role: msg.role === 'system' ? 'user' : msg.role,
            content: msg.role === 'system' 
              ? `System: ${msg.content}` 
              : msg.content
          }))
        }
      };

    case 'google':
      const modelId = model || provider.defaultModel;
      // Combine system message with user message for Google API
      const systemMsg = messages.find(m => m.role === 'system');
      const userMsgs = messages.filter(m => m.role !== 'system');
      const combinedText = systemMsg 
        ? `${systemMsg.content}\n\n${userMsgs.map(m => m.content).join('\n')}`
        : userMsgs.map(m => m.content).join('\n');
      
      return {
        url: `${provider.baseUrl}/${modelId}:generateContent?key=${apiKey}`,
        headers: {
          'Content-Type': 'application/json'
        },
        body: {
          contents: [{
            parts: [{ text: combinedText }]
          }],
          generationConfig: {
            temperature: temperature,
            maxOutputTokens: max_tokens
          }
        }
      };

    default:
      throw new Error(`Unsupported provider: ${providerId}`);
  }
}

/**
 * Extract response content from provider response
 */
function extractResponse(providerId, data) {
  const provider = getProvider(providerId);
  const path = provider.responsePath.split('.');
  let content = data;
  
  for (const key of path) {
    // Handle array indices like [0]
    const arrayMatch = key.match(/(\w+)\[(\d+)\]/);
    if (arrayMatch) {
      content = content[arrayMatch[1]]?.[parseInt(arrayMatch[2])];
    } else {
      content = content[key];
    }
    if (content === undefined) break;
  }
  
  return content || '';
}

// Export for use in background.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API_PROVIDERS, getProvider, buildApiRequest, extractResponse };
}

