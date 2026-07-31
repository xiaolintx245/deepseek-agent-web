import { useState } from 'react';
import {
  ToolOutlined, CheckOutlined, ReadOutlined,
  ThunderboltOutlined, ArrowRightOutlined,
} from '@ant-design/icons';
import { Card, Button, Typography, Tag } from 'antd';
import {
  ROLE_CONFIGS, APP_CONFIG, getRoleConfig, type UserRole,
} from '../config';

const { Text, Title } = Typography;

const ICON_MAP: Record<string, React.ComponentType<{ style?: React.CSSProperties; className?: string }>> = {
  GraduationCap: ReadOutlined,
  Wrench: ToolOutlined,
};

interface RoleSelectorProps {
  /** 当前已选角色（切换场景下传入；首次进入为 null） */
  currentRole?: UserRole | null;
  /** 选择角色回调 */
  onSelect: (role: UserRole) => void;
  /** 取消/跳过（仅在切换场景下提供） */
  onCancel?: () => void;
  /** 是否为首次进入（影响文案与跳过按钮） */
  isFirstTime?: boolean;
}

/**
 * 角色选择页：
 * - 中学生：偏向学科类
 * - 中职生：偏向技术类（默认推荐，软件主要面向群体）
 */
export function RoleSelector({
  currentRole, onSelect, onCancel, isFirstTime = false,
}: RoleSelectorProps) {
  const [hoveredId, setHoveredId] = useState<UserRole | null>(null);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full px-6 py-10 animate-fade-in">
        {/* 头部 */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-lg bg-primary-soft items-center justify-center mb-4 shadow-sm">
            <ReadOutlined style={{ fontSize: 32 }} className="text-primary" />
          </div>
          <Title level={3} style={{ margin: 0 }}>
            {isFirstTime ? `欢迎使用 ${APP_CONFIG.name}` : '切换你的角色'}
          </Title>
          <Text type="secondary" style={{ display: 'block', marginTop: 8, lineHeight: 1.6, maxWidth: '28rem', marginLeft: 'auto', marginRight: 'auto' }}>
            {isFirstTime
              ? '请选择你的身份，我们会为你推荐合适的学习方向与快捷指令。'
              : '不同角色会切换对应的学科/技术方向与系统提示词。'}
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>可以随时在侧边栏切换角色。</Text>
          </Text>
        </div>

        {/* 角色卡片 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {ROLE_CONFIGS.map((r) => {
            const IconComp = ICON_MAP[r.icon] ?? ReadOutlined;
            const isSelected = currentRole === r.id;
            const isHovered = hoveredId === r.id;

            return (
              <Card
                key={r.id}
                hoverable
                onClick={() => onSelect(r.id)}
                onMouseEnter={() => setHoveredId(r.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative cursor-pointer text-left ${
                  isSelected
                    ? 'border-primary bg-primary-soft/40 shadow-card-hover'
                    : 'border-border bg-card'
                }`}
                styles={{ body: { padding: 20 } }}
              >
                {/* 推荐/选中角标 */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5" style={{ zIndex: 1 }}>
                  {r.recommended && !isSelected && (
                    <Tag color="warning" icon={<ThunderboltOutlined />}>
                      推荐
                    </Tag>
                  )}
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                      <CheckOutlined style={{ fontSize: 13 }} />
                    </span>
                  )}
                </div>

                {/* 图标 */}
                <div className={`w-12 h-12 rounded-md ${r.bg} flex items-center justify-center mb-3`}>
                  <IconComp style={{ fontSize: 24 }} className={r.color} />
                </div>

                {/* 名称 + 副标题 */}
                <div className="mb-2">
                  <div className="flex items-center gap-2">
                    <Text strong>{r.name}</Text>
                    {r.recommended && (
                      <Text style={{ fontSize: 11, fontWeight: 500, color: 'rgb(var(--color-accent))' }}>主要面向</Text>
                    )}
                  </div>
                  <Text className={r.color} style={{ fontSize: 12, fontWeight: 500, marginTop: 2, display: 'block' }}>
                    {r.tagline}
                  </Text>
                </div>

                {/* 描述 */}
                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.6, display: 'block', marginBottom: 12 }}>
                  {r.description}
                </Text>

                {/* 选择提示 */}
                <div
                  className={`flex items-center gap-1 text-xs font-medium transition-colors ${
                    isHovered || isSelected ? r.color : 'text-muted-foreground'
                  }`}
                >
                  {isSelected ? (
                    <>已选择</>
                  ) : (
                    <>
                      选择此角色 <ArrowRightOutlined style={{ fontSize: 12 }} />
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {/* 提示说明 */}
        <div className="card bg-muted/30 border-border/60 text-center py-3">
          <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.6 }}>
            软件主要面向 <Text style={{ fontWeight: 500, color: 'rgb(var(--color-accent))' }}>中职生</Text>，
            提供编程、网络运维、电子电工、机械制图、办公应用等技术方向；
            中学生角色提供学科类学习内容。
            <br />
            选择后可随时在侧边栏切换，不影响已保存的学习记录。
          </Text>
        </div>

        {/* 切换场景下的取消按钮 */}
        {!isFirstTime && onCancel && (
          <div className="text-center mt-4">
            <Button onClick={onCancel} type="text" size="small">
              取消
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** 当前角色 badge（用于侧边栏展示） */
export function RoleBadge({ role }: { role: UserRole | null }) {
  const cfg = getRoleConfig(role);
  if (!cfg) return null;
  const IconComp = ICON_MAP[cfg.icon] ?? ReadOutlined;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium ${cfg.bg} ${cfg.color}`}>
      <IconComp style={{ fontSize: 12 }} />
      {cfg.name}
    </span>
  );
}