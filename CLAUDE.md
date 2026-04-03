# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**X to Xiaohongshu Poster** - A Chrome extension that extracts content from X (Twitter) and posts it to Xiaohongshu (Little Red Book) with AI-powered transformation.

## Commands

### Backend Service
```bash
cd /Users/xielei/project/chrome_plug/backend
npm start           # Start production server
npm run dev         # Start with hot reload (--watch)
npm test            # Run Jest tests
```

### Chrome Extension
1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select `extension/` directory
4. After modifying extension files, click the refresh icon on the extension card

## Architecture

```
X Website → content.js → popup.js → background.js → backend API
                                                     │
                                                     ├── claude.js → Claude API (AI transform)
                                                     │
                                                     └── mcp.js → xhs-mcp (port 18060) → Xiaohongshu
```

### Extension (Manifest V3)
- **content.js**: Runs on X.com, extracts tweet/thread content via DOM
- **background.js**: Service worker, handles message routing between popup and backend
- **popup.js**: User interface for extraction, summarization, staging, image generation, and publishing

### Backend (Express.js)
- **routes/api.js**: Main endpoints - `/api/summarize`, `/api/publish`
- **routes/staging.js**: Content staging endpoints
- **routes/imageGen.js**: Invokes baoyu-xhs-images skill via Claude CLI
- **services/claude.js**: Claude AI transformation (Sonnet 4)
- **services/mcp.js**: Xiaohongshu MCP integration, canvas text image generation

## Complete Workflow

```
Extract → Summarize → Stage Content → Generate Images → Publish (with baoyu-xhs-images)
```

1. **Extract**: content.js scrapes page, popup displays
2. **Summarize**: backend calls Claude AI, converts to 小红书 style
3. **Stage**: Saves content to `backend/data/xhs-staging/staged.json`
4. **Generate Images**: Calls baoyu-xhs-images skill via Claude CLI, saves to `backend/data/xhs-staging/generated/`
5. **Publish**: Uses staged content + generated images via `/api/publish/staged`

## Environment Variables

| Variable | Default | Required |
|----------|---------|----------|
| `ANTHROPIC_API_KEY` | - | Yes |
| `PORT` | 3000 | No |
| `MCP_SERVER_URL` | http://localhost:18060 | No |

## Key Files

| Path | Purpose |
|------|---------|
| `backend/server.js` | Express entry point |
| `backend/routes/imageGen.js` | Image generation via baoyu-xhs-images |
| `backend/data/xhs-staging/` | Staged content and generated images |
| `extension/popup.js` | Main UI logic |
| `extension/background.js` | Message hub |

## Notes

- The MCP server (xhs-mcp) must be running on port 18060 for publishing
- baoyu-xhs-images skill outputs to `xhs-images/` then moves to `data/xhs-staging/generated/`
- Generated images are never deleted automatically - only when user clears staged content
