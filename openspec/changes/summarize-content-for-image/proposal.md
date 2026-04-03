## Why

当前发布小红书时，如果无图片，会使用原始内容（前200字符截断）生成文字图片。当内容过长时，截断的文案可能语义不完整，影响小红书帖子的表达效果。

## What Changes

- 在生成文字图片前，对内容进行 AI 总结，精简至 30 字以内
- 使用精简后的内容生成图片，确保语义完整
- 调用 Claude AI 进行内容总结

## Capabilities

### New Capabilities

- `content-summarizer`: 在生成文字图片前，使用 AI 将内容总结为 30 字以内的简短文案

### Modified Capabilities

- 无

## Impact

- 修改 `backend/services/mcp.js` 中的 `generateTextImage` 函数
- 新增 `backend/services/summarizer.js` 用于 AI 总结
- 依赖 `@anthropic-ai/sdk` 进行 AI 调用
