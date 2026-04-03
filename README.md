# X to Xiaohongshu Poster

Chrome 扩展工具，自动将 X (Twitter) 平台的内容提取并发布到小红书。

## 功能特性

- 从 X 平台提取推文和线程内容
- AI 智能总结并转换为小红书风格
- 一键发布到小红书
- 支持手动输入内容

## 项目结构

```
chrome_plug/
├── extension/          # Chrome 扩展
│   ├── manifest.json   # 扩展配置
│   ├── background.js   # 后台 Service Worker
│   ├── content.js      # 内容脚本 (提取 X 平台内容)
│   ├── popup.html      # 弹窗界面
│   ├── popup.js        # 弹窗逻辑
│   └── icons/          # 图标资源
│
└── backend/            # 后端服务
    ├── server.js       # Express 服务器
    ├── routes/api.js   # API 路由
    ├── services/
    │   ├── claude.js   # Claude AI 服务
    │   └── mcp.js      # 小红书 MCP 服务
    ├── middleware/
    │   └── validation.js # 请求验证
    └── package.json
```

## 快速开始

### 1. 配置后端服务

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量配置文件
cp .env.example .env

# 编辑 .env 填入你的 API Key
ANTHROPIC_API_KEY=your_claude_api_key
```

### 2. 启动后端服务

```bash
npm start
# 或开发模式 (支持热重载)
npm run dev
```

后端服务将在 http://localhost:3000 启动。

### 3. 加载 Chrome 扩展

1. 打开 Chrome，进入 `chrome://extensions/`
2. 开启右上角的「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `extension/` 目录

### 4. 使用扩展

1. 打开 X (Twitter) 的任意页面
2. 点击扩展图标
3. 点击「Extract from Page」提取当前页面的内容
4. 或在下方文本框手动输入内容
5. 点击「Summarize & Preview」获取 AI 转换后的小红书内容
6. 确认后点击「Publish to 小红书」发布

## API 端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/health` | GET | 健康检查 |
| `/api/extract` | POST | 接收扩展提取的内容 |
| `/api/summarize` | POST | AI 总结和风格转换 |
| `/api/publish` | POST | 发布到小红书 |

## 环境变量

| 变量 | 必填 | 默认值 | 描述 |
|------|------|--------|------|
| `ANTHROPIC_API_KEY` | 是 | - | Claude API 密钥 |
| `PORT` | 否 | 3000 | 服务器端口 |
| `MCP_SERVER_URL` | 否 | http://localhost:3001 | 小红书 MCP 服务地址 |

## 依赖服务

- **Claude API**: 用于 AI 内容转换
- **xhs-mcp**: 小红书 MCP 服务 (用于自动发布)

## 注意事项

- Chrome 扩展需要用户已在 X 平台登录
- 小红书发布需要 MCP 服务已配置好账号
- 建议先使用手动输入测试 AI 转换效果

## License

MIT
