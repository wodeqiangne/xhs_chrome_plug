## 1. Extension UI Update

- [x] 1.1 Add image paste area HTML structure to `popup.html`
- [x] 1.2 Add image preview container styles to `popup.html`
- [x] 1.3 Add clear image button style

## 2. Extension Logic Implementation

- [x] 2.1 Add pastedImages array to track pasted images in `popup.js`
- [x] 2.2 Add paste event listener to detect clipboard images
- [x] 2.3 Add function to convert clipboard image to base64
- [x] 2.4 Add function to display pasted images in preview area
- [x] 2.5 Add function to remove individual pasted images
- [x] 2.6 Modify publish handler to include images in request

## 3. Backend API Update

- [x] 3.1 Update `/api/publish` endpoint to accept base64 images
- [x] 3.2 Save base64 images as temporary files
- [x] 3.3 Pass image paths to MCP service
