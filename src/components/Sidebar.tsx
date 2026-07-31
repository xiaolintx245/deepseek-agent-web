import {
  PlusOutlined, SettingOutlined, DeleteOutlined, KeyOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, ReadOutlined,
  SwapOutlined, SearchOutlined, EditOutlined, CheckOutlined, CloseOutlined,
} from '@ant-design/icons';
import { Layout, Menu, Button, Input } from 'antd';
import { useState } from 'react';
import { Session } from '../types';
import { APP_CONFIG, getRoleConfig, type UserRole } from '../config';
import type { LearningStats } from '../hooks/useStats';
import { StatsPanel } from './StatsPanel';

const { Sider } = Layout;

interface SidebarProps {
  sessions: Session[];
  currentSessionId: string | null;
  hasKey: boolean;
  sidebarOpen: boolean;
  stats: LearningStats;
  /** 当前用户角色 */
  role?: UserRole | null;
  onToggleSidebar: () => void;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  /** 打开角色切换 */
  onOpenRoleSwitch: () => void;
  /** 重命名会话 */
  onRenameSession?: (id: string, title: string) => void;
}

/** 按日期分组会话 */
function groupSessionsByDate(sessions: Session[]): { label: string; items: Session[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;
  const sevenDaysAgo = today - 7 * 86400000;
  const thirtyDaysAgo = today - 30 * 86400000;

  const groups: Record<string, Session[]> = {
    今天: [],
    昨天: [],
    近7天: [],
    近30天: [],
    更早: [],
  };

  for (const s of sessions) {
    const t = s.updatedAt || s.createdAt;
    if (t >= today) groups.今天.push(s);
    else if (t >= yesterday) groups.昨天.push(s);
    else if (t >= sevenDaysAgo) groups.近7天.push(s);
    else if (t >= thirtyDaysAgo) groups.近30天.push(s);
    else groups.更早.push(s);
  }

  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items: items.sort((a, b) => b.updatedAt - a.updatedAt) }));
}

export function Sidebar({
  sessions,
  currentSessionId,
  hasKey,
  sidebarOpen,
  stats,
  role,
  onToggleSidebar,
  onSelect,
  onNewChat,
  onDelete,
  onOpenSettings,
  onOpenRoleSwitch,
  onRenameSession,
}: SidebarProps) {
  const roleConfig = getRoleConfig(role);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);

  const filtered = searchQuery.trim()
    ? sessions.filter((s) => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : sessions;
  const groups = groupSessionsByDate(filtered);

  const startEditing = (s: Session) => {
    setEditingId(s.id);
    setEditingTitle(s.title);
  };
  const commitEditing = () => {
    if (editingId && editingTitle.trim() && onRenameSession) {
      onRenameSession(editingId, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };
  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  /** 构建 Menu items */
  const buildMenuItems = () => {
    if (groups.length === 0) return [];

    return groups.map((g) => ({
      type: 'group' as const,
      label: g.label,
      key: `group-${g.label}`,
      children: g.items.map((s) => {
        const isActive = s.id === currentSessionId;
        const isEditing = editingId === s.id;
        const isHovered = hoveredItemId === s.id;

        return {
          key: s.id,
          className: `session-item${isActive ? ' active' : ''}`,
          label: isEditing ? (
            <div className="flex items-center gap-1">
              <Input
                autoFocus
                size="small"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEditing();
                  if (e.key === 'Escape') cancelEditing();
                }}
                style={{ flex: 1, minWidth: 0, height: 28, fontSize: 13 }}
              />
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined style={{ fontSize: 14, color: '#52c41a' }} />}
                onClick={(e) => { e.stopPropagation(); commitEditing(); }}
                className="flex items-center justify-center"
                style={{ width: 24, height: 24, minWidth: 24, padding: 0 }}
              />
              <Button
                type="text"
                size="small"
                icon={<CloseOutlined style={{ fontSize: 14, color: '#ff4d4f' }} />}
                onClick={(e) => { e.stopPropagation(); cancelEditing(); }}
                className="flex items-center justify-center"
                style={{ width: 24, height: 24, minWidth: 24, padding: 0 }}
              />
            </div>
          ) : (
            <div
              className="flex items-center justify-between gap-1"
              onMouseEnter={() => setHoveredItemId(s.id)}
              onMouseLeave={() => setHoveredItemId(null)}
            >
              <span className="flex-1 truncate" style={{ fontSize: 13, color: 'rgb(var(--color-foreground))' }}>
                {s.title}
              </span>
              {(isHovered || isActive) && (
                <div className="flex items-center gap-0.5 shrink-0">
                  {onRenameSession && (
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined style={{ fontSize: 13 }} />}
                      onClick={(e) => { e.stopPropagation(); startEditing(s); }}
                      className="flex items-center justify-center"
                      style={{ width: 28, height: 28, minWidth: 28, padding: 0 }}
                      title="重命名"
                    />
                  )}
                  <Button
                    type="text"
                    size="small"
                    icon={<DeleteOutlined style={{ fontSize: 14 }} />}
                    onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                    className="flex items-center justify-center"
                    style={{ width: 28, height: 28, minWidth: 28, padding: 0 }}
                    title="删除对话"
                  />
                </div>
              )}
            </div>
          ),
          onClick: () => {
            if (!isEditing) onSelect(s.id);
          },
        };
      }),
    }));
  };

  const menuItems = buildMenuItems();

  return (
    <Sider
      width={256}
      collapsedWidth={0}
      collapsed={!sidebarOpen}
      trigger={null}
      collapsible
      theme="light"
      className="flex flex-col h-full border-r overflow-hidden"
      style={{
        background: 'rgb(var(--color-card))',
        borderColor: 'rgb(var(--color-border))',
        transition: 'all 0.3s',
      }}
    >
      {/* 顶部校徽区域 */}
      <div
        className="school-banner flex items-center gap-2.5 px-4 shrink-0"
        style={{ height: 64 }}
      >
        <div className="w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shadow-sm shrink-0">
          <ReadOutlined style={{ fontSize: 20, color: '#1E40AF' }} />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-semibold text-white truncate leading-tight text-sm">
            {APP_CONFIG.name}
          </span>
          <span className="text-[11px] text-white/80 truncate leading-tight">
            {APP_CONFIG.subtitle}
          </span>
        </div>
        <Button
          type="text"
          icon={<MenuFoldOutlined style={{ fontSize: 16, color: 'rgba(255,255,255,0.85)' }} />}
          onClick={onToggleSidebar}
          title="收起侧边栏"
          className="ml-auto hover:bg-white/15"
          style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        />
      </div>

      {/* 当前角色卡片 */}
      <div className="p-3 shrink-0">
        {roleConfig ? (
          <Button
            onClick={onOpenRoleSwitch}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left"
            type="default"
            title="点击切换角色"
            style={{
              height: 'auto',
              border: '1px solid rgb(var(--color-border))',
              background: 'rgb(var(--color-muted) / 0.4)',
              borderRadius: 6,
            }}
          >
            <div
              className={`w-8 h-8 rounded-md ${roleConfig.bg} flex items-center justify-center shrink-0`}
            >
              <ReadOutlined style={{ fontSize: 16, color: 'rgb(var(--color-primary))' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold truncate" style={{ color: 'rgb(var(--color-foreground))' }}>
                  {roleConfig.name}
                </span>
                {roleConfig.recommended && (
                  <span className="text-[10px] font-medium shrink-0" style={{ color: 'rgb(var(--color-accent))' }}>
                    主要面向
                  </span>
                )}
              </div>
              <span
                className="text-[11px] truncate block leading-tight"
                style={{ color: 'rgb(var(--color-muted-foreground))' }}
              >
                {roleConfig.tagline}
              </span>
            </div>
            <SwapOutlined
              style={{ fontSize: 14, color: 'rgb(var(--color-muted-foreground))' }}
              className="shrink-0 group-hover:text-primary transition-colors"
            />
          </Button>
        ) : (
          <Button onClick={onOpenRoleSwitch} block>
            <ReadOutlined /> 选择角色
          </Button>
        )}
      </div>

      {/* 新建对话按钮 */}
      <div className="px-3 pb-2 shrink-0">
        <Button onClick={onNewChat} type="primary" block>
          <PlusOutlined /> 新建对话
        </Button>
      </div>

      {/* 搜索框 */}
      {sessions.length > 5 && (
        <div className="px-3 pb-2 shrink-0">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索对话..."
            prefix={<SearchOutlined style={{ fontSize: 14, color: 'rgb(var(--color-muted-foreground))' }} />}
            size="small"
            style={{ height: 32, fontSize: 12 }}
          />
        </div>
      )}

      {/* 学习记录标题 */}
      <div className="px-4 pb-1 shrink-0">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'rgb(var(--color-muted-foreground))' }}
        >
          学习记录
        </span>
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {sessions.length === 0 && (
          <div className="text-center mt-8 px-4">
            <div
              className="w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2"
              style={{ background: 'rgb(var(--color-primary-soft))' }}
            >
              <ReadOutlined style={{ fontSize: 20, color: 'rgb(var(--color-primary))' }} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'rgb(var(--color-muted-foreground))' }}>
              还没有学习记录<br />点击「新建对话」开始吧
            </p>
          </div>
        )}

        {searchQuery.trim() && filtered.length === 0 && (
          <div className="text-center mt-8 px-4">
            <p className="text-xs" style={{ color: 'rgb(var(--color-muted-foreground))' }}>
              未找到匹配的对话
            </p>
          </div>
        )}

        {menuItems.length > 0 && (
          <Menu
            mode="inline"
            selectedKeys={currentSessionId ? [currentSessionId] : []}
            items={menuItems}
            className="bg-transparent border-none"
            onClick={({ key }) => {
              // 导航由 item 级别的 onClick 处理，这里仅做 fallback
            }}
          />
        )}
      </div>

      {/* 统计面板 */}
      <StatsPanel stats={stats} />

      {/* 底部 */}
      <div className="p-3 border-t shrink-0 space-y-1" style={{ borderColor: 'rgb(var(--color-border))' }}>
        <Button
          onClick={onOpenSettings}
          block
          className="flex items-center justify-start text-left"
          type="default"
          style={{ height: 36 }}
        >
          <SettingOutlined /> <span className="text-sm" style={{ color: 'rgb(var(--color-foreground))' }}>设置</span>
        </Button>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-md text-xs"
          style={{ color: hasKey ? 'rgb(var(--color-success))' : 'rgb(var(--color-accent))' }}
        >
          <KeyOutlined style={{ fontSize: 14 }} />
          {hasKey ? 'API Key 已配置' : '未配置 API Key'}
        </div>
      </div>
    </Sider>
  );
}

export { MenuUnfoldOutlined as PanelLeft };