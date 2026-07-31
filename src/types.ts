/**
 * 类型定义
 */

export type Role = 'user' | 'assistant';

export interface Message {
  id: string;
  role: Role;
  content: string;
  /** Reasoner 模型的推理过程（可选） */
  reasoning?: string;
  timestamp: number;
  /** 是否为出错信息 */
  isError?: boolean;
}

export interface Session {
  id: string;
  title: string;
  model: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
}
