import { useState, useCallback } from 'react';
import { Session, Message } from '../types';
import { useLocalStorage } from './useLocalStorage';

/**
 * 会话管理：所有会话保存在浏览器 localStorage，多轮对话历史即消息数组
 */
export function useSessions() {
  const [sessions, setSessions] = useLocalStorage<Session[]>('deepseek_sessions', []);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const currentSession = sessions.find((s) => s.id === currentSessionId);

  const createSession = useCallback(
    (model: string, firstText?: string): Session => {
      const now = Date.now();
      const session: Session = {
        id: crypto.randomUUID(),
        title: firstText ? firstText.slice(0, 30) : '新对话',
        model,
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      setSessions((prev) => [session, ...prev]);
      setCurrentSessionId(session.id);
      return session;
    },
    [setSessions],
  );

  const selectSession = useCallback((id: string) => setCurrentSessionId(id), []);

  const deleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setCurrentSessionId((cur) => (cur === id ? null : cur));
    },
    [setSessions],
  );

  const appendMessages = useCallback(
    (id: string, msgs: Message[]) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const firstUser = msgs.find((m) => m.role === 'user');
          return {
            ...s,
            messages: [...s.messages, ...msgs],
            updatedAt: Date.now(),
            title:
              s.messages.length === 0 && firstUser
                ? firstUser.content.slice(0, 30)
                : s.title,
          };
        }),
      );
    },
    [setSessions],
  );

  const updateMessage = useCallback(
    (id: string, msgId: string, updater: (m: Message) => Message) => {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, messages: s.messages.map((m) => (m.id === msgId ? updater(m) : m)) }
            : s,
        ),
      );
    },
    [setSessions],
  );

  const renameSession = useCallback(
    (id: string, title: string) => {
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)));
    },
    [setSessions],
  );

  /** 截断会话：保留到 msgId（含）为止，msgId 之后的消息全部删除 */
  const truncateAfter = useCallback(
    (id: string, msgId: string) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const idx = s.messages.findIndex((m) => m.id === msgId);
          if (idx === -1) return s;
          return {
            ...s,
            messages: s.messages.slice(0, idx + 1),
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [setSessions],
  );

  /** 更新指定消息内容（用于编辑用户消息） */
  const setMessageContent = useCallback(
    (id: string, msgId: string, content: string) => {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === msgId ? { ...m, content, timestamp: Date.now() } : m,
                ),
                updatedAt: Date.now(),
              }
            : s,
        ),
      );
    },
    [setSessions],
  );

  return {
    sessions,
    currentSessionId,
    currentSession,
    createSession,
    selectSession,
    deleteSession,
    appendMessages,
    updateMessage,
    renameSession,
    setCurrentSessionId,
    truncateAfter,
    setMessageContent,
  };
}

export type SessionsOps = ReturnType<typeof useSessions>;
