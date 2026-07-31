import { useState, useCallback, useRef } from 'react';
import { Message } from '../types';
import { SessionsOps } from './useSessions';
import { Settings } from './useSettings';

interface UseChatParams {
  sessionsOps: SessionsOps;
  settings: Settings;
  onRequireKey: () => void;
}

/**
 * 发送消息并消费流式响应。
 * 多轮对话通过“每次都把完整历史发送给后端”实现：后端无状态，
 * 只负责把消息转发给 DeepSeek 并返回增量文本。
 */
export function useChat({ sessionsOps, settings, onRequireKey }: UseChatParams) {
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  /** 实际执行 SSE 请求并填充指定 assistantMsg */
  const streamInto = useCallback(
    async (sessionId: string, assistantMsgId: string, history: Array<{ role: string; content: string }>) => {
      const patchAssistant = (updater: (m: Message) => Message) =>
        sessionsOps.updateMessage(sessionId, assistantMsgId, updater);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiKey: settings.apiKey.trim(),
            model: settings.model,
            systemPrompt: settings.systemPrompt,
            messages: history,
            temperature: settings.temperature,
            maxTokens: settings.maxTokens,
          }),
          signal: controller.signal,
        });

        if (!resp.ok || !resp.body) {
          let msg = `请求失败（${resp.status}）`;
          try {
            const j = await resp.json();
            if (j?.error) msg = j.error;
          } catch {
            /* ignore */
          }
          patchAssistant((m) => ({ ...m, content: msg, isError: true }));
          return;
        }

        const reader = resp.body.getReader();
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
            try {
              const data = JSON.parse(trimmed.slice(5).trim());
              if (data.type === 'text') {
                patchAssistant((m) => ({ ...m, content: m.content + data.content }));
              } else if (data.type === 'reasoning') {
                patchAssistant((m) => ({
                  ...m,
                  reasoning: (m.reasoning || '') + data.content,
                }));
              } else if (data.type === 'error') {
                patchAssistant((m) => ({
                  ...m,
                  content: m.content || data.message,
                  isError: true,
                }));
              }
            } catch {
              /* 忽略解析错误 */
            }
          }
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          patchAssistant((m) => ({
            ...m,
            content: m.content || `出错了：${err?.message || String(err)}`,
            isError: true,
          }));
        }
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [settings, sessionsOps],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || isLoading) return;

      if (!settings.apiKey || !settings.apiKey.trim()) {
        onRequireKey();
        return;
      }

      // 1. 确定会话（没有则新建）
      let session = sessionsOps.currentSession;
      if (!session) {
        session = sessionsOps.createSession(settings.model, content);
      }
      const sessionId = session.id;

      // 2. 构造消息：历史 + 本次用户消息（不含占位助手消息）
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        timestamp: Date.now(),
      };
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      const history = [...session.messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      sessionsOps.appendMessages(sessionId, [userMsg, assistantMsg]);
      setIsLoading(true);

      await streamInto(sessionId, assistantMsg.id, history);
    },
    [isLoading, settings, sessionsOps, onRequireKey, streamInto],
  );

  /** 重新生成最后一条助手回复 */
  const retry = useCallback(async () => {
    if (isLoading) return;
    const session = sessionsOps.currentSession;
    if (!session || session.messages.length < 2) return;

    // 找到最后一条助手消息和它之前的所有消息
    const msgs = session.messages;
    let lastAssistantIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'assistant') {
        lastAssistantIdx = i;
        break;
      }
    }
    if (lastAssistantIdx <= 0) return;

    const lastAssistant = msgs[lastAssistantIdx];
    const history = msgs.slice(0, lastAssistantIdx).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 重置助手消息内容
    sessionsOps.updateMessage(session.id, lastAssistant.id, (m) => ({
      ...m,
      content: '',
      reasoning: undefined,
      isError: false,
      timestamp: Date.now(),
    }));

    setIsLoading(true);
    await streamInto(session.id, lastAssistant.id, history);
  }, [isLoading, sessionsOps, streamInto]);

  /**
   * 编辑用户消息后重新发送：
   * 1. 更新该用户消息内容
   * 2. 截断其后所有消息
   * 3. 创建新的占位助手消息并流式接收回复
   */
  const editAndResend = useCallback(
    async (msgId: string, newContent: string) => {
      if (isLoading) return;
      const content = newContent.trim();
      if (!content) return;

      if (!settings.apiKey || !settings.apiKey.trim()) {
        onRequireKey();
        return;
      }

      const session = sessionsOps.currentSession;
      if (!session) return;

      // 1. 更新用户消息内容
      sessionsOps.setMessageContent(session.id, msgId, content);
      // 2. 截断到该消息为止
      sessionsOps.truncateAfter(session.id, msgId);

      // 3. 创建占位助手消息
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };
      sessionsOps.appendMessages(session.id, [assistantMsg]);

      // 4. 构造历史（包含刚更新的用户消息）
      const history = session.messages
        .slice(0, session.messages.findIndex((m) => m.id === msgId) + 1)
        .map((m) => ({ role: m.role, content: m.content }));
      // 使用最新内容覆盖最后一条
      if (history.length > 0) {
        history[history.length - 1] = { role: 'user', content };
      }

      setIsLoading(true);
      await streamInto(session.id, assistantMsg.id, history);
    },
    [isLoading, settings, sessionsOps, onRequireKey, streamInto],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
  }, []);

  return { isLoading, sendMessage, stop, retry, editAndResend };
}
