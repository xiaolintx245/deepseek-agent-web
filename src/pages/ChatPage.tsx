import { ChatMessages } from '../components/ChatMessages';
import { ChatInput } from '../components/ChatInput';
import { TemplateBar } from '../components/TemplateBar';
import { Session } from '../types';
import { type UserRole } from '../config';

interface ChatPageProps {
  session: Session | undefined;
  isLoading: boolean;
  hasKey: boolean;
  templatesOpen: boolean;
  externalText: string;
  /** 当前用户角色 */
  role?: UserRole | null;
  onToggleTemplates: () => void;
  onInsertTemplate: (text: string) => void;
  onConsumeExternalText: () => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onRequireKey: () => void;
  /** 重新生成最后一条助手回复 */
  onRetry?: () => void;
  /** 消息反馈 */
  onFeedback?: (messageId: string, feedback: 'up' | 'down') => void;
  /** 编辑用户消息后重新发送 */
  onEditUserMessage?: (msgId: string, newContent: string) => void;
}

export function ChatPage({
  session,
  isLoading,
  hasKey,
  templatesOpen,
  externalText,
  role,
  onToggleTemplates,
  onInsertTemplate,
  onConsumeExternalText,
  onSend,
  onStop,
  onRequireKey,
  onRetry,
  onFeedback,
  onEditUserMessage,
}: ChatPageProps) {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      <ChatMessages
        messages={session?.messages ?? []}
        isLoading={isLoading}
        onPickPrompt={onInsertTemplate}
        role={role}
        onRetry={onRetry}
        onFeedback={onFeedback}
        onEditUserMessage={onEditUserMessage}
      />

      {templatesOpen && (
        <TemplateBar onInsert={onInsertTemplate} onClose={onToggleTemplates} />
      )}

      <ChatInput
        isLoading={isLoading}
        hasKey={hasKey}
        externalText={externalText}
        onExternalTextConsumed={onConsumeExternalText}
        onToggleTemplates={onToggleTemplates}
        templatesOpen={templatesOpen}
        onSend={onSend}
        onStop={onStop}
        onRequireKey={onRequireKey}
      />
    </div>
  );
}
