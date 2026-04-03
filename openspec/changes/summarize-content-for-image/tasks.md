## 1. Add summarization function to Claude service

- [x] 1.1 Add `summarizeForImage` function to `backend/services/claude.js`
- [x] 1.2 Define system prompt for 30-character summarization
- [x] 1.3 Add error handling with fallback

## 2. Modify image generation to use summarization

- [x] 2.1 Update `generateTextImage` in `backend/services/mcp.js` to call summarizer
- [x] 2.2 Handle empty content edge case with default text
- [x] 2.3 Add timeout for AI summarization (5 seconds max)
