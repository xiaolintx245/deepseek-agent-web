import { useLocalStorage } from './useLocalStorage';
import { APP_CONFIG } from '../config';

/**
 * 用户设置：API Key、模型、系统提示词、温度等，均持久化在浏览器本地
 */
export function useSettings() {
  const [apiKey, setApiKey] = useLocalStorage('deepseek_api_key', '');
  const [model, setModel] = useLocalStorage('deepseek_model', 'deepseek-v4-flash');
  const [systemPrompt, setSystemPrompt] = useLocalStorage(
    'deepseek_system_prompt',
    APP_CONFIG.defaultSystemPrompt,
  );
  const [temperature, setTemperature] = useLocalStorage('deepseek_temperature', 0.7);
  const [maxTokens, setMaxTokens] = useLocalStorage('deepseek_max_tokens', 2048);

  return {
    apiKey, setApiKey,
    model, setModel,
    systemPrompt, setSystemPrompt,
    temperature, setTemperature,
    maxTokens, setMaxTokens,
  };
}

export type Settings = ReturnType<typeof useSettings>;
