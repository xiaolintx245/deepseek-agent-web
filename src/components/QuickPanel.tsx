import { useState, useMemo } from 'react';
import {
  CalculatorOutlined, BookOutlined, TranslationOutlined,
  ExperimentOutlined, GlobalOutlined, CodeOutlined,
  ApartmentOutlined, ThunderboltOutlined, EditOutlined,
  FileTextOutlined, BulbOutlined, RightOutlined,
} from '@ant-design/icons';
import { Button, Tag, Card, Typography } from 'antd';
import { SUBJECTS, getDailyQuote, getRoleConfig, type UserRole } from '../config';

const { Text } = Typography;

const ICON_MAP: Record<string, React.ComponentType<{ style?: React.CSSProperties }>> = {
  Calculator: CalculatorOutlined,
  BookOpen: BookOutlined,
  Languages: TranslationOutlined,
  FlaskConical: ExperimentOutlined,
  Globe: GlobalOutlined,
  Code2: CodeOutlined,
  Network: ApartmentOutlined,
  Zap: ThunderboltOutlined,
  Ruler: EditOutlined,
  FileSpreadsheet: FileTextOutlined,
};

interface QuickPanelProps {
  onPick: (text: string) => void;
  /** 当前用户角色：决定显示学科类还是技术类方向 */
  role?: UserRole | null;
}

export function QuickPanel({ onPick, role }: QuickPanelProps) {
  const roleConfig = getRoleConfig(role);

  // 根据角色筛选学科/方向集合；未选角色时展示全部（兼容场景）
  const subjects = useMemo(() => {
    if (!roleConfig) return SUBJECTS;
    return SUBJECTS.filter((s) => roleConfig.subjectIds.includes(s.id));
  }, [roleConfig]);

  const [activeId, setActiveId] = useState<string>(subjects[0]?.id ?? SUBJECTS[0].id);
  const active = subjects.find((s) => s.id === activeId) ?? subjects[0] ?? SUBJECTS[0];
  const ActiveIcon = ICON_MAP[active.icon] ?? BookOutlined;
  const quote = getDailyQuote();

  // 若筛选后为空（理论上不会发生），回退到全部
  const list = subjects.length > 0 ? subjects : SUBJECTS;

  return (
    <div className="space-y-4">
      {/* 每日寄语 */}
      <Card
        size="small"
        className="bg-gradient-to-r from-primary-soft/60 to-accent-soft/40"
        styles={{ body: { display: 'flex', alignItems: 'center', gap: 12, padding: 12 } }}
      >
        <div className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0">
          <BulbOutlined style={{ fontSize: 18, color: 'var(--color-highlight)' }} />
        </div>
        <div className="min-w-0">
          <Text type="secondary" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            每日寄语
          </Text>
          <p className="text-sm text-foreground truncate font-medium" title={quote} style={{ margin: 0 }}>{quote}</p>
        </div>
        {roleConfig && (
          <Tag
            style={{ marginLeft: 'auto', flexShrink: 0, display: 'none' }}
            className={`sm:inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ${roleConfig.bg} ${roleConfig.color}`}
          >
            {roleConfig.name} · {roleConfig.tagline}
          </Tag>
        )}
      </Card>

      {/* 学科/方向选择 */}
      <div className="flex flex-wrap gap-2">
        {list.map((s) => {
          const Icon = ICON_MAP[s.icon] ?? BookOutlined;
          const isActive = s.id === active.id;
          return (
            <Button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              shape="round"
              size="small"
              icon={<Icon style={{ fontSize: 14 }} />}
              className={isActive ? `${s.bg} ${s.color} shadow-sm` : ''}
              type={isActive ? 'primary' : 'default'}
              ghost={isActive}
            >
              {s.name}
            </Button>
          );
        })}
      </div>

      {/* 学科/方向快捷提问 */}
      <Card size="small" styles={{ body: { padding: 16 } }}>
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-8 h-8 rounded-md ${active.bg} flex items-center justify-center`}>
            <span className={active.color}><ActiveIcon style={{ fontSize: 16 }} /></span>
          </div>
          <div>
            <Text strong style={{ fontSize: 14 }}>{active.name} · 快捷提问</Text>
            <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>点击填入输入框</Text>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {active.prompts.map((p) => (
            <Button
              key={p}
              onClick={() => onPick(p)}
              type="text"
              className="text-left"
              style={{ height: 'auto', padding: '8px 12px', whiteSpace: 'normal', textAlign: 'left' }}
            >
              <RightOutlined style={{ fontSize: 14, marginRight: 8, flexShrink: 0 }} />
              <span style={{ lineHeight: 1.6 }}>{p}</span>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}