## Why

用户需要频繁在X平台获取内容并分享到小红书，但手动复制粘贴、总结、转换格式的流程繁琐且重复性高。通过构建一个Chrome插件+后端服务的完整工具链，可以实现一键提取X平台内容、AI智能总结、自动发布到小红书的端到端自动化。

## What Changes

1. **Chrome扩展开发**
   - 读取当前X平台页面内容（推文、thread、图片）
   - 提取关键信息（作者、发布时间、正文、媒体）
   - 提供简洁的UI交互界面
   - 支持选择特定推文或整个thread

2. **后端服务开发**
   - 接收Chrome扩展请求
   - 调用Claude AI进行内容总结
   - 将总结内容转换为小红书风格（emoji、标签、段落）
   - 整合小红书MCP进行自动发布

3. **X平台内容提取**
   - 支持单条推文提取
   - 支持完整thread提取
   - 支持图片URL提取

4. **AI转换逻辑**
   - 保留核心信息
   - 添加适合小红书的emoji和排版
   - 自动生成相关话题标签
   - 控制在适当字数范围

## Capabilities

### New Capabilities
- `chrome-extension`: Chrome扩展核心功能，负责页面内容提取和用户交互
- `x-content-extractor`: X平台特定的内容提取逻辑，处理推文结构
- `ai-summarizer`: AI总结和风格转换服务
- `xhs-publisher`: 小红书发布集成，通过MCP服务自动发布

### Modified Capabilities
- 无（全新项目）

## Impact

- **新增依赖**: Chrome Extension API, Claude API, xhs-mcp服务
- **后端服务**: 需要部署Node.js/Python后端服务
- **外部服务**: 依赖Claude API和xhs-mcp服务的可用性
- **用户配置**: 需要用户配置API密钥和服务端点
