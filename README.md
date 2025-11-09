# ICS Maker - Chrome Extension

A Chrome extension that converts highlighted text into ICS calendar files using AI. Simply highlight text on any webpage, click the extension icon, and download a calendar event file.

## Features

- 📅 Convert highlighted text to ICS calendar files
- 🤖 Supports multiple LLM providers (OpenAI, Anthropic, Google, OpenRouter, Together AI)
- 🔐 Secure API key storage (stored locally, never shared)
- 🎯 Works on any webpage
- ⚡ Quick and easy to use
- 🔄 Flexible provider selection - choose the best model for your needs

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the extension directory

### From Chrome Web Store

*(Coming soon)*

## Setup

1. **Get an API Key from your preferred provider**
   - **OpenAI**: Visit [OpenAI API Keys](https://platform.openai.com/api-keys)
   - **Anthropic Claude**: Visit [Anthropic Console](https://console.anthropic.com/settings/keys)
   - **Google Gemini**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **OpenRouter**: Visit [OpenRouter Keys](https://openrouter.ai/keys) (access to multiple models)
   - **Together AI**: Visit [Together AI Settings](https://api.together.xyz/settings/api-keys)

2. **Configure the Extension**
   - Click the extension icon in Chrome
   - Click "Settings (API Key)" or right-click the icon → Options
   - Select your preferred **LLM Provider** from the dropdown
   - Choose a **Model** from the available options
   - Paste your API key
   - Click "Save Settings"

### Supported Providers

- **OpenAI**: GPT-4o, GPT-4 Turbo, GPT-4, GPT-3.5 Turbo
- **Anthropic Claude**: Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Sonnet, Claude 3 Haiku
- **Google Gemini**: Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini Pro
- **OpenRouter**: Unified API with access to 100+ models from multiple providers
- **Together AI**: Open-source models like Llama 3, Mixtral

## Usage

1. **Highlight text** on any webpage that contains event information
   - Example: "Meeting with John on March 15, 2024 at 2:00 PM in Conference Room A"
   - Example: "Dentist appointment tomorrow at 10am"

2. **Click the extension icon** in your Chrome toolbar

3. **Click "Generate ICS File"** in the popup

4. **The ICS file will be automatically downloaded** and can be imported into:
   - Google Calendar
   - Apple Calendar
   - Outlook
   - Any calendar application that supports ICS format

## Project Structure

```
/
├── manifest.json          # Extension manifest (MV3)
├── background.js          # Service worker for API calls
├── content_script.js      # Reads highlighted text from pages
├── popup.html             # Extension popup UI
├── popup.js               # Popup logic
├── options.html           # Settings page
├── options.js             # Settings page logic
├── utils/
│   ├── ics.js            # ICS file generation utilities
│   └── date.js           # Date formatting utilities
├── assets/
│   └── icon128.png       # Extension icon
└── README.md             # This file
```

## Development

### Prerequisites

- Chrome browser
- OpenAI API key

### Building

No build process required! This is a vanilla JavaScript extension.

### Testing

1. Load the extension in developer mode
2. Test on various webpages with different text formats
3. Verify ICS files can be imported into calendar applications

## Permissions

- `storage`: To save your API key and settings locally
- `activeTab`: To read highlighted text from the current tab
- `scripting`: To inject content scripts
- Host permissions for multiple LLM providers:
  - `https://api.openai.com/*` - OpenAI
  - `https://api.anthropic.com/*` - Anthropic Claude
  - `https://generativelanguage.googleapis.com/*` - Google Gemini
  - `https://openrouter.ai/*` - OpenRouter
  - `https://api.together.xyz/*` - Together AI

## Privacy

- Your API key is stored locally in Chrome's sync storage
- No data is sent to any server except your selected LLM provider's API
- The extension only accesses text you explicitly highlight
- No tracking or analytics
- You can switch providers at any time in the settings

## Troubleshooting

### "API key not found"
- Make sure you've set your API key in the options page
- Verify you've selected the correct provider that matches your API key

### "API key validation warning"
- OpenAI keys should start with `sk-`
- Anthropic keys should start with `sk-ant-`
- OpenRouter keys should start with `sk-or-`
- Google API keys don't have a standard prefix

### "No text selected"
- Highlight text on the webpage before clicking the extension icon
- Try refreshing the page and selecting again

### "Failed to generate ICS file"
- Check your OpenAI API key is valid
- Ensure you have API credits available
- Check your internet connection

### ICS file won't import
- Verify the file has a `.ics` extension
- Try opening it in a text editor to check the format
- Some calendar apps require specific date formats

## License

MIT License - feel free to use and modify as needed.

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## Support

For issues or questions, please open an issue on the repository.

