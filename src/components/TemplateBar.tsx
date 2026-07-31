import { ThunderboltOutlined, PlusOutlined, CloseOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';
import { PROMPT_TEMPLATES } from '../config';

const { Text } = Typography;

interface TemplateBarProps {
  onInsert: (text: string) => void;
  onClose?: () => void;
}

export function TemplateBar({ onInsert, onClose }: TemplateBarProps) {
  return (
    <div className="border-b border-border bg-muted/30 px-4 py-2">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-1.5">
          <ThunderboltOutlined style={{ fontSize: 14, color: 'var(--color-highlight)' }} />
          <Text strong style={{ fontSize: 12 }}>提示词模板</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>点击插入到输入框，替换 ___ 后发送</Text>
          {onClose && (
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined />}
              onClick={onClose}
              style={{ marginLeft: 'auto' }}
              title="收起"
            />
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {PROMPT_TEMPLATES.map((t) => (
            <Button
              key={t.id}
              onClick={() => onInsert(t.content)}
              size="small"
              icon={<PlusOutlined />}
              title={t.desc}
              className="shrink-0"
            >
              {t.title}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}