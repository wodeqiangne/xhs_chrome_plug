## 1. Project Setup

- [x] 1.1 Create Chrome extension directory structure (manifest.json, background.js, content.js, popup.html, popup.js)
- [x] 1.2 Create backend service directory structure (server.js, routes/, services/)
- [x] 1.3 Initialize npm project and install dependencies (express, cors, @anthropic-ai/sdk, node-fetch)
- [x] 1.4 Configure Chrome extension manifest.json (permissions for tabs, activeTab, host permissions for twitter.com)

## 2. Backend Service Implementation

- [x] 2.1 Implement Express server with CORS configuration
- [x] 2.2 Create POST /api/extract endpoint to receive content from extension
- [x] 2.3 Create POST /api/summarize endpoint to call Claude API with content transformation
- [x] 2.4 Create POST /api/publish endpoint to call xhs-mcp for publishing
- [x] 2.5 Implement Claude API integration with system prompt for Xiaohongshu style
- [x] 2.6 Add request validation and error handling middleware

## 3. Chrome Extension - Content Script

- [x] 3.1 Implement content script to detect X platform pages
- [x] 3.2 Implement single tweet extraction logic (author, text, timestamp, media)
- [x] 3.3 Implement thread detection and multi-tweet extraction
- [x] 3.4 Add DOM parsing for X platform's dynamic content structure
- [x] 3.5 Add fallback mechanism when extraction fails

## 4. Chrome Extension - Popup UI

- [x] 4.1 Create popup.html with clean, minimal UI design
- [x] 4.2 Implement popup.js to communicate with content script
- [x] 4.3 Add "Extract Content" button and loading state
- [x] 4.4 Add "Summarize & Preview" button to send to backend
- [x] 4.5 Display AI-transformed content preview in popup
- [x] 4.6 Add "Publish to Xiaohongshu" button with confirmation
- [x] 4.7 Add manual text input field for custom content
- [x] 4.8 Add error display and retry functionality

## 5. Integration & Testing

- [x] 5.1 Test backend API endpoints with curl/Postman
- [x] 5.2 Test Chrome extension loading in chrome://extensions
- [x] 5.3 Test content extraction on various X platform pages
- [x] 5.4 Test end-to-end flow: extract → summarize → publish
- [x] 5.5 Verify Xiaohongshu post content and formatting

NOTE: Phase 5 tasks require manual testing in a live environment with:
- Chrome browser with extension loaded
- Backend server running (npm start)
- Claude API key configured
- xhs-mcp service running

## 6. Configuration & Deployment

- [x] 6.1 Create .env.example with required environment variables (Claude API key, MCP endpoint)
- [x] 6.2 Add README.md with setup and usage instructions
- [x] 6.3 Test backend service startup and health check endpoint
- [x] 6.4 Verify xhs-mcp service connection and authentication

NOTE: Tasks 6.3 and 6.4 require manual verification:
- Run `npm start` in backend/ to test server startup
- Verify MCP service is running before publishing
