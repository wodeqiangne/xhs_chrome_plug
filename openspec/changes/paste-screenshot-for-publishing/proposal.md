## Why

当前发布小红书时，需要依赖 AI 提取和转换推文内容。但如果用户希望保留推文的原始展示形式（如包含图片、格式、作者信息等），AI 提取可能会丢失信息或产生误差。用户手动截图推文并粘贴，是一种更直接、更保真的方式。

## What Changes

- 插件支持监听粘贴事件，获取剪贴板中的图片数据
- 支持从 popup 界面触发"粘贴图片"功能
- 将图片数据传递给后端，后端转发给 MCP 服务发布
- 支持单张或多张图片粘贴

## Capabilities

### New Capabilities

- `screenshot-paste`: 支持用户粘贴推文截图作为发布图片

### Modified Capabilities

- 无

## Impact

- 修改 `extension/popup.html` 添加图片粘贴区域
- 修改 `extension/popup.js` 添加粘贴事件监听和图片处理逻辑
- 修改 `backend/routes/api.js` 的 `/publish` 端点支持接收图片数据
- 图片以 base64 或临时文件形式传递
