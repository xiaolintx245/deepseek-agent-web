import { useMemo } from 'react';
import { Session } from '../types';

export interface LearningStats {
  /** 总对话数 */
  totalSessions: number;
  /** 总消息数（用户消息） */
  totalQuestions: number;
  /** 累计学习天数（去重日期） */
  learningDays: number;
  /** 今日是否已学习 */
  studiedToday: boolean;
  /** 本周学习天数 */
  weekDays: number;
  /** 每日目标进度（百分比，0-100） */
  todayProgress: number;
  /** 连续学习天数（打卡） */
  streak: number;
}

/** 学习目标：每日 3 个提问 */
const DAILY_GOAL = 3;

/** 一天开始的时间戳 */
function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** 返回 YYYY-MM-DD 字符串 */
function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/**
 * 基于 sessions 计算学习统计数据
 */
export function useStats(sessions: Session[]): LearningStats {
  return useMemo(() => {
    const totalSessions = sessions.length;
    let totalQuestions = 0;
    const daySet = new Set<string>();
    const todayKey = dayKey(Date.now());

    for (const s of sessions) {
      for (const m of s.messages) {
        if (m.role === 'user') {
          totalQuestions++;
          daySet.add(dayKey(m.timestamp));
        }
      }
    }

    const learningDays = daySet.size;
    const studiedToday = daySet.has(todayKey);

    // 本周学习天数
    const now = new Date();
    const weekStart = new Date(now);
    // 周一作为一周起点
    const wd = (now.getDay() + 6) % 7;
    weekStart.setDate(now.getDate() - wd);
    weekStart.setHours(0, 0, 0, 0);
    let weekDays = 0;
    for (const key of daySet) {
      const [y, m, d] = key.split('-').map(Number);
      if (new Date(y, m - 1, d).getTime() >= weekStart.getTime()) weekDays++;
    }

    // 今日提问数 & 进度
    let todayCount = 0;
    const todayStart = startOfDay(Date.now());
    for (const s of sessions) {
      for (const m of s.messages) {
        if (m.role === 'user' && m.timestamp >= todayStart) todayCount++;
      }
    }
    const todayProgress = Math.min(100, Math.round((todayCount / DAILY_GOAL) * 100));

    // 连续学习天数（打卡）
    let streak = 0;
    let cursor = startOfDay(Date.now());
    // 若今天没学，从昨天开始算
    if (!daySet.has(dayKey(cursor))) {
      cursor -= 86400000;
    }
    while (daySet.has(dayKey(cursor))) {
      streak++;
      cursor -= 86400000;
    }

    return {
      totalSessions,
      totalQuestions,
      learningDays,
      studiedToday,
      weekDays,
      todayProgress,
      streak,
    };
  }, [sessions]);
}

export const DAILY_GOAL_COUNT = DAILY_GOAL;
