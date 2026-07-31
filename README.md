# DeepSeek Agent (ZhiXue Agent)

> An AI learning assistant for campus students, built on the DeepSeek API.

**ZhiXue Agent** is a client-side agent web application: you bring your **own DeepSeek API Key**, then engage in **multi-turn conversations** with AI. It ships with an **Electron wrapper** so you can package it as a desktop app, while still being able to develop and debug directly in the browser.

Available in other languages: [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

## Features

- 🔑 **Bring your own API Key**: Fill in your DeepSeek API Key in *Settings*. It is stored locally in the browser (localStorage) and is only sent to the official DeepSeek API — never uploaded to any third party.
- 💬 **Multi-turn conversations**: Full message history is sent with every request, keeping context automatically.
- ⚡ **Streaming output**: AI replies are streamed token-by-token via SSE; the Pro model also displays its **reasoning process**.
- 🎓 **Role-based learning**: Choose between *Middle School Student* (academic subjects) and *Vocational School Student* (technical skills); each role has its own system prompt.
- 📚 **Subject quick commands & prompt templates**: One-click preset prompts for math, Chinese, English, sciences, history, programming, networking, electronics, mechanical drawing, office apps, and more.
- 🌗 **Light / dark themes**: Follows the system automatically, and can be toggled manually.
- 🗂️ **Multi-session management**: Store multiple conversations locally; switch, rename, or delete them anytime. Export a session as **Markdown**.
- 📊 **Statistics panel**: Track study statistics such as session counts and message counts.
- 🖥️ **Electron desktop**: Package once for Windows / macOS / Linux; the browser can still be used during development.

## Tech Stack

- **Frontend**: React 18 + Vite 5 + TypeScript + Tailwind CSS + Ant Design 6
- **Backend**: Express (lightweight stateless proxy that forwards messages to the DeepSeek Chat Completions API and streams the response back)
- **Desktop**: Electron + electron-builder

> The backend is a **stateless proxy**: every request carries the full history and API Key from the frontend; the backend only forwards and never stores sessions. This keeps behavior identical in both the browser and Electron.

## Quick Start (Browser Development)

```bash
# 1. Install dependencies
npm install

# 2. Start the dev servers (Express backend + Vite frontend together)
npm run dev
```

Open **http://localhost:5173** in your browser, go to *Settings* and fill in your DeepSeek API Key (get one at <https://platform.deepseek.com/api_keys>), then start chatting.

- Frontend (Vite): http://localhost:5173
- Backend API (Express): http://localhost:3001, API prefix `/api`

## Running Backend / Frontend Separately

```bash
npm run dev:server   # Express only (port 3001)
npm run dev:client   # Vite only (port 5173, requires the backend to be running)
```

## Building a Static Site

```bash
npm run build        # Output goes to dist/
npm run preview      # Preview the build output
```

In production mode, Express serves `dist/` directly and also exposes the `/api` endpoints:

```bash
npm run build && npm run start   # Visit http://localhost:3001
```

## Electron Desktop App

```bash
# Dev mode: auto-start dev servers and open an Electron window (run npm install first)
npm run electron:dev

# Or manually: run npm run dev first, then in another terminal run npm run electron

# Package a distributable build (output to release/)
npm run dist
```

Packaging configuration lives in the `build` field of `package.json` (`asar: false`, including `dist/`, `server/`, `electron/`, `node_modules/`).

## Project Structure

```
deepseek-agent-web/
├── server/                 # Express backend (DeepSeek proxy, SSE streaming)
│   ├── app.mjs             # Creates the Express app (API + static hosting)
│   └── index.mjs           # Standalone entry point (npm run dev:server / start)
├── src/                    # React frontend
│   ├── App.tsx
│   ├── components/         # Sidebar / Header / ChatMessages / ChatInput / SettingsPage / RightPanel ...
│   ├── hooks/              # useChat / useSessions / useSettings / useTheme / useModels / useStats ...
│   ├── pages/ChatPage.tsx
│   ├── config.ts           # App config, roles, subjects, prompt templates, daily quotes
│   └── types.ts
├── electron/               # Electron main process and preload script
│   ├── main.cjs
│   └── preload.cjs
├── vite.config.ts          # Port and /api proxy configuration
└── tailwind.config.js
```

## API Reference

### `GET /api/health`

Health check.

```json
{ "status": "ok", "provider": "deepseek", "timestamp": "..." }
```

### `GET /api/models`

Returns the list of available models:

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

Request body:

```json
{
  "apiKey": "sk-...",
  "model": "deepseek-v4-flash",
  "systemPrompt": "optional system prompt",
  "messages": [{ "role": "user", "content": "Hello" }],
  "temperature": 0.7,
  "maxTokens": 2048
}
```

The response is an SSE stream with the following event types:

- `data: {"type":"text","content":"..."}` — incremental text
- `data: {"type":"reasoning","content":"..."}` — reasoning process (DeepSeek V4 Pro, optional)
- `data: {"type":"error","message":"..."}` — error
- `data: {"type":"done"}` — stream finished

> The backend always forwards the DeepSeek request with `thinking: { type: 'enabled' }` and `reasoning_effort: 'high'` enabled.

## License

This project is built on top of the `codebuddy-chat-web` scaffold from the CodeBuddy SDK.
