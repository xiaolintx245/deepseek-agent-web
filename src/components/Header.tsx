import { Layout, Button, Select, Typography, Tag, theme } from 'antd';
import {
  MenuUnfoldOutlined,
  SunOutlined,
  MoonOutlined,
  PlusOutlined,
  SettingOutlined,
  LeftOutlined,
  DownloadOutlined,
  SlidersOutlined,
} from '@ant-design/icons';
import { ModelOption } from '../types';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

interface HeaderProps {
  title: string;
  model: string;
  models: ModelOption[];
  theme: 'light' | 'dark';
  hasKey: boolean;
  sidebarOpen: boolean;
  isSettingsView: boolean;
  /** 是否为角色选择视图（隐藏模型/导出等操作） */
  isRoleView?: boolean;
  canExport: boolean;
  /** 右侧面板是否打开 */
  rightPanelOpen?: boolean;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onModelChange: (model: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  onExport: () => void;
  /** 切换右侧面板 */
  onToggleRightPanel?: () => void;
  /** 返回上一视图（角色切换场景下提供） */
  onBack?: () => void;
}

export function Header({
  title, model, models, theme: themeMode, hasKey, sidebarOpen,
  isSettingsView, isRoleView, canExport, rightPanelOpen,
  onToggleSidebar, onToggleTheme, onModelChange, onNewChat,
  onOpenSettings, onExport, onToggleRightPanel, onBack,
}: HeaderProps) {
  const { token } = theme.useToken();

  return (
    <AntHeader
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        height: 56,
        padding: '0 16px',
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        flexShrink: 0,
        lineHeight: 'normal',
      }}
    >
      {!sidebarOpen && (
        <Button
          type="text"
          icon={<MenuUnfoldOutlined />}
          onClick={onToggleSidebar}
          title="展开侧边栏"
        />
      )}

      {isSettingsView || isRoleView ? (
        <Button
          type="text"
          size="small"
          icon={<LeftOutlined />}
          onClick={onBack}
          disabled={!onBack}
          title={onBack ? '返回' : undefined}
        >
          返回
        </Button>
      ) : (
        <Title
          level={5}
          style={{
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: token.colorText,
          }}
        >
          {title}
        </Title>
      )}

      {!isSettingsView && !isRoleView && (
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* 连接状态 badge */}
          <Tag
            className="hidden sm:flex"
            color={hasKey ? 'success' : 'warning'}
            style={{ marginInlineEnd: 0 }}
          >
            {hasKey ? '已连接' : '未连接'}
          </Tag>

          {/* 导出 */}
          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={onExport}
            disabled={!canExport}
            title="导出为 Markdown"
          />

          {/* 模型选择 */}
          <Select
            value={model}
            onChange={onModelChange}
            style={{ minWidth: 120 }}
            size="small"
            options={models.map((m) => ({ value: m.id, label: m.name }))}
          />

          {/* 右侧面板 */}
          {onToggleRightPanel && (
            <Button
              type="text"
              icon={<SlidersOutlined />}
              onClick={onToggleRightPanel}
              title="会话设置"
              style={
                rightPanelOpen
                  ? { color: token.colorPrimary, background: token.colorPrimaryBg }
                  : undefined
              }
            />
          )}

          {/* 新对话 */}
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={onNewChat}
            className="hidden sm:flex"
          >
            新对话
          </Button>
        </div>
      )}

      <Button
        type="text"
        icon={themeMode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
        onClick={onToggleTheme}
        title="切换主题"
        style={isSettingsView || isRoleView ? { marginLeft: 'auto' } : undefined}
      />

      {!isSettingsView && !isRoleView && (
        <Button
          type="text"
          icon={<SettingOutlined />}
          onClick={onOpenSettings}
          title="设置"
        />
      )}
    </AntHeader>
  );
}