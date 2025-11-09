// Service worker for Chrome Extension MV3
// Handles API calls to multiple LLM providers and ICS file generation/download

// Import API provider configurations
importScripts('utils/api-providers.js');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generateICS') {
    generateICS(request.text)
      .then(result => {
        sendResponse({ success: true, icsContent: result.icsContent, eventTitle: result.eventTitle });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep channel open for async response
  }
});

async function generateICS(selectedText) {
  // Get settings from storage
  const result = await chrome.storage.sync.get(['llmProvider', 'llmModel', 'apiKey', 'openaiApiKey']);
  
  // Backward compatibility: migrate old settings
  let provider = result.llmProvider || 'openai';
  let model = result.llmModel;
  let apiKey = result.apiKey || result.openaiApiKey;

  if (!apiKey) {
    throw new Error('API key not found. Please set it in the options page.');
  }

  // Get provider configuration
  const providerConfig = getProvider(provider);
  if (!model) {
    model = providerConfig.defaultModel;
  }

  // Call LLM API to extract event information
  const prompt = `Extract calendar event information from the following text and return ONLY a JSON object with these fields:
{
  "title": "event title",
  "description": "event description (optional), INCLUDING any details such as booking confirmation numbers, reference numbers, or any other relevant information.",
  "startDate": "YYYY-MM-DDTHH:mm:ss (ISO 8601 format)",
  "endDate": "YYYY-MM-DDTHH:mm:ss (ISO 8601 format)",
  "location": "event location (optional)"
}

If any information is missing, make reasonable assumptions. The text is:
${selectedText}`;

  const systemMessage = 'You are a helpful assistant that extracts calendar event information from text and returns only valid JSON.';
  const messages = [
    { role: 'system', content: systemMessage },
    { role: 'user', content: prompt }
  ];

  try {
    // Build API request based on provider
    const apiRequest = buildApiRequest(provider, apiKey, model, messages, {
      temperature: 0.3,
      max_tokens: 500
    });

    // Add OpenRouter HTTP Referer header if needed
    const headers = { ...apiRequest.headers };
    if (providerConfig.requiresHttpReferer) {
      headers['HTTP-Referer'] = chrome.runtime.getURL('');
      headers['X-Title'] = 'ICS Maker';
    }

    const response = await fetch(apiRequest.url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(apiRequest.body)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || errorData.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const content = extractResponse(provider, data)?.trim();

    if (!content) {
      throw new Error(`No response from ${providerConfig.name}`);
    }

    // Parse JSON from response (may be wrapped in markdown code blocks)
    let eventData;
    try {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || content.match(/(\{[\s\S]*\})/);
      eventData = JSON.parse(jsonMatch ? jsonMatch[1] : content);
    } catch (parseError) {
      throw new Error('Failed to parse AI response as JSON');
    }

    // Generate ICS file
    const icsContent = generateICSFile(eventData);
    return {
      icsContent: icsContent,
      eventTitle: eventData.title || 'event'
    };
  } catch (error) {
    throw error;
  }
}

function generateICSFile(eventData) {
  const { title, description, startDate, endDate, location } = eventData;

  if (!title || !startDate) {
    throw new Error('Missing required fields: title and startDate are required');
  }

  // Import ICS utility (we'll use inline for now, or import from utils)
  const ics = generateICSContent(title, description, startDate, endDate, location);
  return ics;
}

function generateICSContent(title, description, startDate, endDate, location) {
  const now = new Date();
  const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@ics-maker`;

  // Format dates for ICS (YYYYMMDDTHHmmssZ)
  const formatICSDate = (dateStr) => {
    const date = new Date(dateStr);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');
    return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
  };

  const dtstart = formatICSDate(startDate);
  const dtend = formatICSDate(endDate || startDate);
  const dtstamp = formatICSDate(now.toISOString());

  // Escape text fields for ICS format
  const escapeICS = (text) => {
    if (!text) return '';
    return text
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  };

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ICS Maker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstart}`,
    `DTEND:${dtend}`,
    `SUMMARY:${escapeICS(title)}`,
  ];

  if (description) {
    lines.push(`DESCRIPTION:${escapeICS(description)}`);
  }

  if (location) {
    lines.push(`LOCATION:${escapeICS(location)}`);
  }

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}
