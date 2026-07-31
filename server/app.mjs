import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
const DEFAULT_SYSTEM_PROMPT = '你是一个乐于助人的 AI 助手，请用简洁清晰的方式回答用户的问题。';

/**
 * 创建 Express 应用
 * - /api/health      健康检查
 * - /api/models      返回 DeepSeek 可用模型列表
 * - /api/chat        接收用户消息 + 自己的 API Key，流式转发给 DeepSeek
 * - 其余路由：生产环境下回退到 Vite 构建产物 (dist/)
 */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // 健康检查
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', provider: 'deepseek', timestamp: new Date().toISOString() });
  });

  // 模型列表（静态）
  app.get('/api/models', (_req, res) => {
    res.json({
      models: [
        { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '通用对话模型，响应快、成本低，支持思考模式' },
        { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '旗舰模型，擅长复杂推理与深度分析' },
      ],
      defaultModel: 'deepseek-v4-flash',
    });
  });

  // 聊天接口（流式）
  app.post('/api/chat', async (req, res) => {
    const {
      apiKey, model = 'deepseek-chat', systemPrompt, messages,
      temperature = 0.7, maxTokens,
    } = req.body || {};

    if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
      return res.status(400).json({ error: '缺少 DeepSeek API Key，请在设置中填写。' });
    }
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: '消息内容为空。' });
    }

    // 组装发送给 DeepSeek 的消息（仅保留 user / assistant / system 角色）
    const deepseekMessages = [];
    if (systemPrompt && String(systemPrompt).trim()) {
      deepseekMessages.push({ role: 'system', content: String(systemPrompt).trim() });
    }
    for (const m of messages) {
      const role = m?.role;
      const content = typeof m?.content === 'string' ? m.content : '';
      if ((role === 'user' || role === 'assistant') && content) {
        deepseekMessages.push({ role, content });
      }
    }
    if (deepseekMessages.length === 0) {
      return res.status(400).json({ error: '没有有效的对话内容。' });
    }

    // SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

    try {
      const upstream = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          messages: deepseekMessages,
          stream: true,
          temperature: typeof temperature === 'number' ? temperature : 0.7,
          ...(maxTokens ? { max_tokens: maxTokens } : {}),
          thinking: { type: 'enabled' },
          reasoning_effort: 'high',
        }),
      });

      if (!upstream.ok || !upstream.body) {
        let detail = '';
        try { detail = await upstream.text(); } catch { /* ignore */ }
        let message = `DeepSeek 返回错误 (${upstream.status})`;
        // 尝试解析 DeepSeek 的错误结构
        try {
          const parsed = JSON.parse(detail);
          if (parsed?.error?.message) message = parsed.error.message;
        } catch { if (detail) message += `: ${detail.slice(0, 300)}`; }
        send({ type: 'error', message });
        return res.end();
      }

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const data = trimmed.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const choice = json?.choices?.[0];
            if (!choice) continue;
            const delta = choice.delta || {};
            if (delta.content) {
              send({ type: 'text', content: delta.content });
            }
            // Reasoner 模型的推理过程
            if (delta.reasoning_content) {
              send({ type: 'reasoning', content: delta.reasoning_content });
            }
          } catch {
            // 忽略无法解析的行
          }
        }
      }

      send({ type: 'done' });
      res.end();
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      send({ type: 'error', message: `连接 DeepSeek 失败：${message}` });
      res.end();
    }
  });

  // 生产环境：托管前端构建产物
  const distDir = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
