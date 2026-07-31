import { ModelOption } from '../types';

export const DEEPSEEK_MODELS: ModelOption[] = [
  { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '通用对话模型，响应快、成本低，支持思考模式' },
  { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '旗舰模型，擅长复杂推理与深度分析' },
];

export function useModels() {
  return { models: DEEPSEEK_MODELS };
}
