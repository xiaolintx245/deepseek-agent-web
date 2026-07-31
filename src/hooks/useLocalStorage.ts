import { useState, useEffect } from 'react';

/** 简单的 localStorage 状态钩子，自动序列化/持久化 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 忽略写入失败（如隐私模式） */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
