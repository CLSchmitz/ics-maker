// Popup script for ICS Maker extension

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const textInput = document.getElementById('textInput');
  const statusDiv = document.getElementById('status');
  const optionsLink = document.getElementById('optionsLink');

  // Check if API key is set (support both old and new format)
  chrome.storage.sync.get(['apiKey', 'openaiApiKey'], (result) => {
    if (!result.apiKey && !result.openaiApiKey) {
      showStatus('Please set your API key in Settings', 'error');
      generateBtn.disabled = true;
    }
  });

  // Get selected text from content script and populate textarea
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getSelectedText' }, (response) => {
      if (chrome.runtime.lastError) {
        // If there's an error (e.g., content script not loaded), allow manual input
        textInput.placeholder = 'Type or paste text here, or highlight text on the page and reopen the popup.';
        return;
      }

      const text = response?.text || '';
      if (text) {
        textInput.value = text;
        // Enable button if text is present
        generateBtn.disabled = false;
      } else {
        // Allow manual input even if no text is selected
        textInput.placeholder = 'No text selected. Please highlight text on the page or type/paste text here.';
      }
    });
  });

  // Enable/disable generate button based on textarea content
  textInput.addEventListener('input', () => {
    const text = textInput.value.trim();
    generateBtn.disabled = !text;
  });

  // Generate ICS button click
  generateBtn.addEventListener('click', async () => {
    // Get text from textarea (user may have edited it)
    const text = textInput.value.trim();

    if (!text) {
      showStatus('Please enter or select some text to convert.', 'error');
      return;
    }

    generateBtn.disabled = true;
    generateBtn.innerHTML = '<span class="spinner"></span>Generating...';
    showStatus('Generating ICS file...', 'info');

    try {
      // Send to background script to generate ICS
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
          { action: 'generateICS', text: text },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            resolve(response);
          }
        );
      });

      if (response.success) {
        // Download the ICS file using event title for filename
        const eventTitle = response.eventTitle || 'event';
        downloadICS(response.icsContent, eventTitle);
        showStatus('ICS file generated and downloaded!', 'success');
      } else {
        throw new Error(response.error || 'Failed to generate ICS file');
      }
    } catch (error) {
      showStatus('Error: ' + error.message, 'error');
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = 'Generate ICS File';
      // Re-enable button if text is still present
      const currentText = textInput.value.trim();
      generateBtn.disabled = !currentText;
    }
  });

  // Options link
  optionsLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';

    if (type === 'success' || type === 'info') {
      setTimeout(() => {
        statusDiv.style.display = 'none';
      }, 3000);
    }
  }

  function downloadICS(icsContent, eventTitle) {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    // Convert event title to filename: lowercase, spaces to hyphens, remove special chars
    const sanitizedTitle = eventTitle
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')           // Replace spaces with hyphens
      .replace(/[^a-z0-9-]/g, '')     // Remove special characters except hyphens
      .replace(/-+/g, '-')            // Replace multiple hyphens with single hyphen
      .replace(/^-|-$/g, '');         // Remove leading/trailing hyphens
    
    // Use sanitized title as filename (add timestamp if title is empty)
    const filenameBase = sanitizedTitle || `event-${Date.now()}`;
    const filename = `ics-files/${filenameBase}.ics`;
    
    // Use Chrome Downloads API to save to subfolder
    chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        console.error('Download error:', chrome.runtime.lastError);
        // Fallback to default download if subfolder fails
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filenameBase}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      // Clean up the blob URL after a short delay
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }
});

