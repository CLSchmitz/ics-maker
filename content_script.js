// Content script that reads highlighted/selected text from the page

let selectedText = '';

// Listen for text selection
document.addEventListener('mouseup', () => {
  const selection = window.getSelection();
  if (selection && selection.toString().trim()) {
    selectedText = selection.toString().trim();
  }
});

// Listen for keyboard selection
document.addEventListener('keyup', () => {
  const selection = window.getSelection();
  if (selection && selection.toString().trim()) {
    selectedText = selection.toString().trim();
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSelectedText') {
    // Get current selection
    const selection = window.getSelection();
    const text = selection && selection.toString().trim() ? selection.toString().trim() : selectedText;
    
    sendResponse({ text: text || '' });
  }
});

