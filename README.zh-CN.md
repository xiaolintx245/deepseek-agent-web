# DeepSeek Agent（智学 Agent）

> 基于 DeepSeek API 的校园智能学习助手。

**智学 Agent** 是一款客户端 Agent Web 应用：用户**输入自己的 DeepSeek API Key**，即可与 AI 进行**多轮对话**。同时提供 **Electron 封装**，可打包为桌面应用，并**支持在浏览器中直接开发调试**。

其他语言版本：[English](README.md) · [日本語](README.ja.md)

## 功能特性

- 🔑 **自带 API Key**：用户在「设置」中填写自己的 DeepSeek API Key，保存在浏览器本地（localStorage），不上传到任何第三方（仅发给 DeepSeek 官方接口）。
- 💬 **多轮对话**：完整的历史消息随每次请求发送，自动保持上下文连续。
- ⚡ **流式输出**：基于 SSE 逐字展示 AI 回复；Pro 模型还会展示「推理过程」。
- 🎓 **角色化学习**：可选择「中学生」（学科类）或「中职生」（技术类），不同角色对应不同的系统提示词。
- 📚 **学科快捷指令与提示词模板**：内置数学、语文、英语、理化生、政史地、编程、网络运维、电子电工、机械制图、办公应用等方向的预设提示词，一键填入。
- 🌗 **明暗主题**：自动跟随系统，可手动切换。
- 🗂️ **多会话管理**：本地保存多个对话，可随时切换、重命名、删除；支持将会话**导出为 Markdown**。
- 📊 **学习统计**：统计面板展示会话数、消息数等学习数据。
- 🖥️ **Electron 桌面端**：一键打包为 Windows / macOS / Linux 桌面应用；开发时仍可用浏览器。

## 技术栈

- 前端：React 18 + Vite 5 + TypeScript + Tailwind CSS + Ant Design 6
- 后端：Express（轻量无状态代理，负责把消息转发给 DeepSeek 的 Chat Completions 接口并流式返回）
- 桌面：Electron + electron-builder

> 后端采用**无状态代理**设计：每次请求由前端携带完整历史与 API Key，后端只做转发，不做会话存储。这样在浏览器与 Electron 中行为完全一致。

## 快速开始（浏览器开发）

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（同时拉起 Express 后端 + Vite 前端）
npm run dev
```

打开浏览器访问 **http://localhost:5173**，进入「设置」填写你的 DeepSeek API Key（获取地址：<https://platform.deepseek.com/api_keys>），即可开始对话。

- 前端（Vite）：http://localhost:5173
- 后端 API（Express）：http://localhost:3001 ，接口前缀 `/api`

## 仅启动后端 / 仅前端

```bash
npm run dev:server   # 仅 Express（端口 3001）
npm run dev:client   # 仅 Vite（端口 5173，需要后端已运行）
```

## 构建为静态站点

```bash
npm run build        # 产物输出到 dist/
npm run preview      # 预览构建产物
```

生产模式下 Express 会直接托管 `dist/` 并提供 `/api` 接口：

```bash
npm run build && npm run start   # 访问 http://localhost:3001
```

## Electron 桌面端

```bash
# 开发模式：自动启动 dev 服务器并用 Electron 窗口加载（需先 npm install 安装 electron）
npm run electron:dev

# 或者手动：先 npm run dev，再另开终端 npm run electron

# 打包为可分发包（输出到 release/）
npm run dist
```

打包配置见 `package.json` 中的 `build` 字段（`asar: false`，已包含 `dist/`、`server/`、`electron/`、`node_modules/`）。

## 主要目录结构

```
deepseek-agent-web/
├── server/                 # Express 后端（DeepSeek 代理，SSE 流式）
│   ├── app.mjs             # 创建 Express 应用（API + 托管前端）
│   └── index.mjs           # 独立启动入口（npm run dev:server / start）
├── src/                    # React 前端
│   ├── App.tsx
│   ├── components/         # Sidebar / Header / ChatMessages / ChatInput / SettingsPage / RightPanel ...
│   ├── hooks/              # useChat / useSessions / useSettings / useTheme / useModels / useStats ...
│   ├── pages/ChatPage.tsx
│   ├── config.ts           # 应用配置、角色、学科、提示词模板、每日寄语
│   └── types.ts
├── electron/               # Electron 主进程与预加载脚本
│   ├── main.cjs
│   └── preload.cjs
├── vite.config.ts          # 端口与 /api 代理配置
└── tailwind.config.js
```

## 接口说明

### `GET /api/health`

健康检查。

```json
{ "status": "ok", "provider": "deepseek", "timestamp": "..." }
```

### `GET /api/models`

返回可用模型列表：

```json
{
  "models": [
    { "id": "deepseek-v4-flash", "name": "DeepSeek V4 Flash", "description": "..." },
    { "id": "deepseek-v4-pro", "name": "DeepSeek V4 Pro", "description": "..." }
  ],
  "defaultModel": "deepseek-v4-flash"
}
```

### `POST /api/chat`

请求体：

```json
{
  "apiKey": "sk-...",
  "model": "deepseek-v4-flash",
  "systemPrompt": "可选的系统提示词",
  "messages": [{ "role": "user", "content": "你好" }],
  "temperature": 0.7,
  "maxTokens": 2048
}
```

响应为 SSE 流，事件类型：

- `data: {"type":"text","content":"..."}` —— 增量文本
- `data: {"type":"reasoning","content":"..."}` —— 推理过程（DeepSeek V4 Pro，可选）
- `data: {"type":"error","message":"..."}` —— 错误
- `data: {"type":"done"}` —— 结束

> 后端转发 DeepSeek 请求时始终开启 `thinking: { type: 'enabled' }` 与 `reasoning_effort: 'high'`。

## 许可

本项目基于 CodeBuddy SDK 的 `codebuddy-chat-web` 脚手架改造而来。
