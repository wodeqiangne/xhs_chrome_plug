## Context

当前 `backend/services/mcp.js` 中的 `generateTextImage` 函数在无图片时会使用原始内容的前 200 字符生成文字图片。这种方式会导致：
1. 内容过长时被截断，语义不完整
2. 图片上的文字可能不通顺

## Goals / Non-Goals

**Goals:**
- 在生成文字图片前，使用 Claude AI 对内容进行总结
- 总结后的内容控制在 30 字以内，确保语义完整
- 保持现有 API 兼容性，不影响其他功能

**Non-Goals:**
- 不修改已有图片的处理逻辑
- 不添加新的 API 端点

## Decisions

1. **使用现有 Claude SDK**：项目已依赖 `@anthropic-ai/sdk`，直接使用 `claudeService` 进行总结
2. **修改位置**：`generateTextImage` 函数内部，在生成图片前先调用总结逻辑
3. **复用 `claudeService`**：不新建 service，而是扩展现有 `claudeService` 的能力

## Risks / Trade-offs

- **风险**：AI 总结增加延迟，可能影响发布速度
  - **缓解**：仅在无图片时触发，且 30 字总结计算量小
- **风险**：AI 服务不可用时会导致发布失败
  - **缓解**：添加 try-catch 降级逻辑，失败时回退到截断策略
