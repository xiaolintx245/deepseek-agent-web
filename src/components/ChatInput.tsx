import { useState, useRef, useEffect } from 'react';
import { Button, Input, Typography } from 'antd';
import { SendOutlined, StopOutlined, KeyOutlined, ThunderboltOutlined } from '@ant-design/icons';

interface ChatInputProps {
  isLoading: boolean;
  hasKey: boolean;
  externalText?: string;
  onExternalTextConsumed?: () => void;
  onToggleTemplates?: () => void;
  templatesOpen?: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onRequireKey: () => void;
}

export function ChatInput({
  isLoading, hasKey, externalText,
  onExternalTextConsumed, onToggleTemplates, templatesOpen,
  onSend, onStop, onRequireKey,
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<any>(null);

  useEffect(() => {
    if (externalText !== undefined && externalText !== '') {
      setValue(externalText);
      onExternalTextConsumed?.();
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  }, [externalText, onExternalTextConsumed]);

  const submit = () => {
    const text = value.trim();
    if (!text || isLoading) return;
    if (!hasKey) { onRequireKey(); return; }
    onSend(text);
    setValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <div className="border-t border-border bg-card px-4 py-3 shrink-0">
      <div className="max-w-3xl mx-auto flex items-center gap-2">
        {/* 模板按钮 */}
        {onToggleTemplates && (
          <Button
            onClick={onToggleTemplates}
            type={templatesOpen ? 'primary' : 'default'}
            icon={<ThunderboltOutlined />}
            title="提示词模板"
          />
        )}

        <Input.TextArea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          autoSize={{ minRows: 1, maxRows: 8 }}
          placeholder={hasKey ? '输入你的问题，Enter 发送，Shift+Enter 换行…' : '请先在设置中配置 DeepSeek API Key'}
        />

        {isLoading ? (
          <Button
            onClick={onStop}
            icon={<StopOutlined />}
            shape="circle"
            type="primary"
            title="停止生成"
          />
        ) : (
          <Button
            onClick={submit}
            disabled={!value.trim()}
            icon={<SendOutlined />}
            shape="circle"
            type="primary"
            title="发送"
          />
        )}
      </div>

      {!hasKey && (
        <div className="max-w-3xl mx-auto mt-2 flex items-center gap-1.5 text-xs text-accent">
          <KeyOutlined style={{ fontSize: 13 }} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            尚未配置 API Key，发送消息会跳转到设置页。
          </Typography.Text>
        </div>
      )}

      <div className="max-w-3xl mx-auto mt-1.5 text-center">
        <Typography.Text type="secondary" style={{ fontSize: 11 }}>
          内容由 AI 生成，请仔细甄别，注意学术诚信。
        </Typography.Text>
      </div>
    </div>
  );
}