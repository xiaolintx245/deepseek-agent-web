import { useState, useCallback } from 'react';
import { ConfigProvider, theme as antTheme } from 'antd';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SettingsPage } from './components/SettingsPage';
import { ChatPage } from './pages/ChatPage';
import { RoleSelector } from './components/RoleSelector';
import { RightPanel } from './components/RightPanel';
import { useTheme } from './hooks/useTheme';
import { useSettings } from './hooks/useSettings';
import { useModels } from './hooks/useModels';
import { useSessions } from './hooks/useSessions';
import { useChat } from './hooks/useChat';
import { useStats } from './hooks/useStats';
import { useRole } from './hooks/useRole';
import { exportSessionAsMarkdown } from './utils/exportSession';
import type { UserRole } from './config';

type View = 'chat' | 'settings' | 'role';

function App() {
  const { theme, toggleTheme } = useTheme();
  const settings = useSettings();
  const { models } = useModels();
  const isDark = theme === 'dark';

  // 与现有 CSS 变量匹配的 antd 主题配置
  const antdThemeConfig = {
    algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#1E40AF',
      colorSuccess: '#166534',
      colorWarning: '#EA580C',
      colorError: '#DC2626',
      colorBgLayout: isDark ? '#0F172A' : '#F8FAFC',
      colorBgContainer: isDark ? '#1E293B' : '#FFFFFF',
      colorBorder: isDark ? '#334155' : '#E2E8F0',
      colorText: isDark ? '#F1F5F9' : '#0F172A',
      colorTextSecondary: isDark ? '#94A3B8' : '#64748B',
      borderRadius: 10,
      fontFamily: "'Microsoft YaHei','Source Han Sans SC','PingFang SC','Hiragino Sans GB',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif",
    },
    components: {
      Layout: {
        headerBg: isDark ? '#1E293B' : '#FFFFFF',
        siderBg: isDark ? '#1E293B' : '#FFFFFF',
        bodyBg: isDark ? '#0F172A' : '#F8FAFC',
        headerHeight: 56,
      },
      Menu: {
        itemBg: 'transparent',
        itemBorderRadius: 10,
        itemColor: isDark ? '#F1F5F9' : '#0F172A',
        itemHoverBg: isDark ? '#334155' : '#F1F5F9',
        itemSelectedBg: isDark ? '#1E3A5F' : '#DBEAFE',
        itemSelectedColor: isDark ? '#60A5FA' : '#1E40AF',
      },
      Button: {
        primaryShadow: 'none',
        borderRadius: 10,
      },
      Input: {
        borderRadius: 10,
      },
      Select: {
        borderRadius: 10,
      },
      Card: {
        borderRadius: 14,
      },
      Slider: {
        trackBg: '#1E40AF',
        handleColor: '#1E40AF',
        railBg: isDark ? '#334155' : '#E2E8F0',
      },
    },
  };
  const sessionsOps = useSessions();
  const stats = useStats(sessionsOps.sessions);
  const roleOps = useRole(settings.setSystemPrompt);

  const [view, setView] = useState<View>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [externalText, setExternalText] = useState('');
  // 是否处于「切换角色」模式（区别于首次进入）
  const [roleSwitching, setRoleSwitching] = useState(false);

  const requireKey = useCallback(() => setView('settings'), []);

  const { isLoading, sendMessage, stop, retry, editAndResend } = useChat({
    sessionsOps,
    settings,
    onRequireKey: requireKey,
  });

  const hasKey = !!settings.apiKey.trim();

  // 首次进入且未选择角色：强制展示角色选择页
  const needsRoleSelection = !roleOps.role;

  const handleNewChat = useCallback(() => {
    sessionsOps.setCurrentSessionId(null);
    setView('chat');
  }, [sessionsOps]);

  const handleSelectSession = useCallback(
    (id: string) => {
      sessionsOps.selectSession(id);
      setView('chat');
    },
    [sessionsOps],
  );

  const handleModelChange = useCallback(
    (model: string) => {
      settings.setModel(model);
      if (sessionsOps.currentSessionId) {
        sessionsOps.renameSession(sessionsOps.currentSessionId, sessionsOps.currentSession?.title ?? '新对话');
      }
    },
    [settings, sessionsOps],
  );

  // 点击快捷指令 / 模板：填入输入框（不直接发送，便于二次编辑）
  const handleInsertText = useCallback((text: string) => {
    setExternalText(text);
  }, []);

  const handleConsumeExternalText = useCallback(() => {
    setExternalText('');
  }, []);

  const handleExport = useCallback(() => {
    if (sessionsOps.currentSession && sessionsOps.currentSession.messages.length > 0) {
      exportSessionAsMarkdown(sessionsOps.currentSession);
    }
  }, [sessionsOps.currentSession]);

  // 角色选择/切换
  const handleSelectRole = useCallback(
    (next: UserRole) => {
      roleOps.selectRole(next);
      setRoleSwitching(false);
      setView('chat');
    },
    [roleOps],
  );

  const handleOpenRoleSwitch = useCallback(() => {
    setRoleSwitching(true);
    setView('role');
  }, []);

  const handleCancelRoleSwitch = useCallback(() => {
    setRoleSwitching(false);
    setView('chat');
  }, []);

  // 消息反馈（目前仅本地记录，可扩展为上报）
  const handleFeedback = useCallback((_messageId: string, _feedback: 'up' | 'down') => {
    // 预留：可在此处上报反馈数据
  }, []);

  // 角色选择/切换视图：占满主区域，不显示常规 Header
  if (needsRoleSelection || view === 'role') {
    return (
      <ConfigProvider theme={antdThemeConfig}>
      <div
        className="flex h-screen w-screen overflow-hidden"
        style={{ backgroundColor: 'rgb(var(--color-background))' }}
      >
        <Sidebar
          sessions={sessionsOps.sessions}
          currentSessionId={sessionsOps.currentSessionId}
          hasKey={hasKey}
          sidebarOpen={sidebarOpen}
          stats={stats}
          role={roleOps.role}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onSelect={handleSelectSession}
          onNewChat={handleNewChat}
          onDelete={sessionsOps.deleteSession}
          onOpenSettings={() => setView('settings')}
          onOpenRoleSwitch={handleOpenRoleSwitch}
          onRenameSession={sessionsOps.renameSession}
        />
        <main className="flex-1 flex flex-col min-w-0">
          <Header
            title={roleSwitching ? '切换角色' : '选择你的角色'}
            model={settings.model}
            models={models}
            theme={theme}
            hasKey={hasKey}
            sidebarOpen={sidebarOpen}
            isSettingsView={false}
            isRoleView
            canExport={false}
            onToggleSidebar={() => setSidebarOpen((o) => !o)}
            onToggleTheme={toggleTheme}
            onModelChange={handleModelChange}
            onNewChat={handleNewChat}
            onOpenSettings={() => setView('settings')}
            onExport={handleExport}
            onBack={needsRoleSelection ? undefined : handleCancelRoleSwitch}
          />
          <RoleSelector
            currentRole={roleOps.role}
            isFirstTime={needsRoleSelection}
            onSelect={handleSelectRole}
            onCancel={needsRoleSelection ? undefined : handleCancelRoleSwitch}
          />
        </main>
      </div>
      </ConfigProvider>
    );
  }

  const title = view === 'settings' ? '设置' : sessionsOps.currentSession?.title || '智学 Agent';
  const canExport =
    view !== 'settings' &&
    !!sessionsOps.currentSession &&
    sessionsOps.currentSession.messages.length > 0;

  return (
    <ConfigProvider theme={antdThemeConfig}>
    <div className="flex h-screen w-screen overflow-hidden" style={{ backgroundColor: 'rgb(var(--color-background))' }}>
      <Sidebar
        sessions={sessionsOps.sessions}
        currentSessionId={sessionsOps.currentSessionId}
        hasKey={hasKey}
        sidebarOpen={sidebarOpen}
        stats={stats}
        role={roleOps.role}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onSelect={handleSelectSession}
        onNewChat={handleNewChat}
        onDelete={sessionsOps.deleteSession}
        onOpenSettings={() => setView('settings')}
        onOpenRoleSwitch={handleOpenRoleSwitch}
        onRenameSession={sessionsOps.renameSession}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          model={settings.model}
          models={models}
          theme={theme}
          hasKey={hasKey}
          sidebarOpen={sidebarOpen}
          isSettingsView={view === 'settings'}
          canExport={canExport}
          rightPanelOpen={rightPanelOpen}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onToggleTheme={toggleTheme}
          onModelChange={handleModelChange}
          onNewChat={handleNewChat}
          onOpenSettings={() => setView('settings')}
          onExport={handleExport}
          onToggleRightPanel={view === 'chat' ? () => setRightPanelOpen((o) => !o) : undefined}
          onBack={() => setView('chat')}
        />

        <div className="flex-1 flex min-h-0">
          {view === 'settings' ? (
            <SettingsPage settings={settings} models={models} />
          ) : (
            <>
              <ChatPage
                session={sessionsOps.currentSession}
                isLoading={isLoading}
                hasKey={hasKey}
                templatesOpen={templatesOpen}
                externalText={externalText}
                role={roleOps.role}
                onToggleTemplates={() => setTemplatesOpen((o) => !o)}
                onInsertTemplate={handleInsertText}
                onConsumeExternalText={handleConsumeExternalText}
                onSend={sendMessage}
                onStop={stop}
                onRequireKey={requireKey}
                onRetry={retry}
                onFeedback={handleFeedback}
                onEditUserMessage={editAndResend}
              />
              <RightPanel
                open={rightPanelOpen}
                onClose={() => setRightPanelOpen(false)}
                settings={settings}
                models={models}
                currentSession={sessionsOps.currentSession}
                onModelChange={handleModelChange}
              />
            </>
          )}
        </div>
      </main>
    </div>
    </ConfigProvider>
  );
}

export default App;
