// Background service worker for X to Xiaohongshu Poster extension

// Listen for messages from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_CONTENT') {
    // Forward to backend API
    fetch('http://localhost:3000/api/extract', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(message.payload)
    })
    .then(res => res.json())
    .then(data => sendResponse({ success: true, data }))
    .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // Keep channel open for async response
  }

  if (message.type === 'SUMMARIZE') {
    fetch('http://localhost:3000/api/summarize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(message.payload)
    })
    .then(res => res.json())
    .then(data => sendResponse(data))  // Don't wrap - data already has success property
    .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (message.type === 'PUBLISH') {
    fetch('http://localhost:3000/api/publish', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(message.payload)
    })
    .then(res => res.json())
    .then(data => sendResponse(data))  // Don't wrap - data already has success property
    .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  return false;
});

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('X to Xiaohongshu Poster extension installed:', details.reason);
});
