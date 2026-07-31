import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { ROLE_CONFIGS, getRoleConfig, type UserRole } from '../config';

const STORAGE_KEY = 'deepseek_user_role';

/**
 * 用户角色管理：
 * - 持久化用户选择的角色（中学生 / 中职生）
 * - 角色变更时同步更新系统提示词
 *
 * 设计说明：本软件主要面向中职生，vocational 为默认推荐角色，
 * 但首次进入仍需用户主动选择以明确归属。
 */
export function useRole(
  onSystemPromptChange?: (prompt: string) => void,
) {
  const [role, setRole] = useLocalStorage<UserRole | null>(STORAGE_KEY, null);

  // 选择角色：同时同步系统提示词（用户可在设置中再自定义）
  const selectRole = useCallback(
    (next: UserRole) => {
      const cfg = getRoleConfig(next);
      setRole(next);
      if (cfg && onSystemPromptChange) {
        onSystemPromptChange(cfg.systemPrompt);
      }
    },
    [setRole, onSystemPromptChange],
  );

  const clearRole = useCallback(() => setRole(null), [setRole]);

  return {
    role,
    roleConfig: getRoleConfig(role),
    selectRole,
    clearRole,
    /** 默认推荐角色（软件主要面向中职生） */
    defaultRole: ROLE_CONFIGS.find((r) => r.recommended)?.id ?? 'vocational',
  };
}

export type RoleOps = ReturnType<typeof useRole>;
