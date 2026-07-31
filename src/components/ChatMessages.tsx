import { useEffect, useRef, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import {
  UserOutlined, ReadOutlined, DownOutlined, ExclamationCircleOutlined,
  CopyOutlined, CheckOutlined, ReloadOutlined, LikeOutlined, DislikeOutlined,
  ArrowDownOutlined, EditOutlined,
} from '@ant-design/icons';
import { Button, message as antdMessage, Tooltip, Typography } from 'antd';
import { Message } from '../types';
import { QuickPanel } from './QuickPanel';
import { CodeCopyButton } from './CodeCopyButton';
import { getRoleConfig, type UserRole } from '../config';

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
  onPickPrompt: (text: string) => void;
  /** 当前用户角色：传递给 QuickPanel 显示对应的学科/技术方向 */
  role?: UserRole | null;
  /** 重试最后一条用户消息 */
  onRetry?: () => void;
  /** 反馈回调 */
  onFeedback?: (messageId: string, feedback: 'up' | 'down') => void;
  /** 编辑用户消息后重新发送 */
  onEditUserMessage?: (msgId: string, newContent: string) => void;
}

export function ChatMessages({ messages, isLoading, onPickPrompt, role, onRetry, onFeedback, onEditUserMessage }: ChatMessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  // 检测是否滚动到底部附近
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNearBottom = distanceFromBottom < 80;
    setShowScrollDown(!isNearBottom && el.scrollHeight > el.clientHeight + 100);
    setAutoScroll(isNearBottom);
  }, []);

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, autoScroll]);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setAutoScroll(true);
  }, []);

  if (messages.length === 0) {
    return <WelcomeView onPick={onPickPrompt} role={role} />;
  }

  return (
    <div className="flex-1 overflow-y-auto relative" ref={scrollRef} onScroll={handleScroll}>
      <div className="max-w-3xl mx-auto w-full px-4 py-6 space-y-6">
        {messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            message={m}
            isLoading={isLoading}
            isLast={i === messages.length - 1}
            showRetry={!!onRetry && i === messages.length - 1 && m.role === 'assistant' && !isLoading}
            onRetry={onRetry}
            onFeedback={onFeedback}
            onEditUserMessage={onEditUserMessage}
            canEdit={!!onEditUserMessage && !isLoading}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* 回到底部按钮 */}
      {showScrollDown && (
        <Button
          onClick={scrollToBottom}
          type="text"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-card border border-border shadow-card-hover hover:bg-muted"
          title="回到底部"
        >
          <ArrowDownOutlined />
        </Button>
      )}
    </div>
  );
}

function WelcomeView({ onPick, role }: { onPick: (text: string) => void; role?: UserRole | null }) {
  const roleConfig = getRoleConfig(role);
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full px-4 py-8 animate-fade-in">
        <div className="text-center mb-6">
          <div className="inline-flex w-16 h-16 rounded-lg bg-primary-soft items-center justify-center mb-3 shadow-sm">
            <ReadOutlined style={{ fontSize: 32 }} className="text-primary" />
          </div>
          <h1 className="text-foreground">欢迎使用 智学 Agent</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
            {roleConfig
              ? `你好，${roleConfig.name}！选择下方的方向开始学习，历史记录会自动保存。`
              : '你的校园智能学习助手。输入问题即可开始多轮对话，历史记录会自动保存。'}
            <br />
            首次使用请先在「设置」中填入 DeepSeek API Key。
          </p>
        </div>
        <QuickPanel onPick={onPick} role={role} />
      </div>
    </div>
  );
}

/** 格式化时间戳为 HH:mm */
function formatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

interface MessageBubbleProps {
  message: Message;
  isLoading: boolean;
  isLast: boolean;
  showRetry: boolean;
  onRetry?: () => void;
  onFeedback?: (messageId: string, feedback: 'up' | 'down') => void;
  onEditUserMessage?: (msgId: string, newContent: string) => void;
  canEdit?: boolean;
}

function MessageBubble({ message, isLoading, showRetry, onRetry, onFeedback, onEditUserMessage, canEdit }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  // 流式状态：助手消息且正在加载。content 为空时显示跳动圆点，否则显示内容 + 光标
  const isStreaming = !isUser && isLoading;
  const showPlaceholder = isStreaming && message.content === '';
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    antdMessage.success('已复制');
  };

  const handleFeedback = (f: 'up' | 'down') => {
    setFeedback(feedback === f ? null : f);
    onFeedback?.(message.id, f);
  };

  const startEdit = () => {
    setEditValue(message.content);
    setIsEditing(true);
  };
  const cancelEdit = () => {
    setIsEditing(false);
    setEditValue('');
  };
  const commitEdit = () => {
    const v = editValue.trim();
    if (!v) return;
    if (v !== message.content) {
      onEditUserMessage?.(message.id, v);
    }
    setIsEditing(false);
    setEditValue('');
  };

  return (
    <div className={`group flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* 头像 */}
      <div
        className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
          isUser
            ? 'bg-muted text-foreground'
            : 'bg-primary-soft text-primary'
        }`}
      >
        {isUser ? <UserOutlined /> : <ReadOutlined />}
      </div>

      <div className={`flex-1 min-w-0 ${isUser ? 'flex flex-col items-end' : ''}`}>
        {/* 名称 + 时间戳 */}
        <div className={`flex items-center gap-2 mb-1 text-[11px] text-muted-foreground ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="font-medium text-foreground/80">{isUser ? '我' : '智学 Agent'}</span>
          <span>{formatTime(message.timestamp)}</span>
          {isStreaming && !showPlaceholder && (
            <span className="flex items-center gap-1 text-primary">
              <span className="w-1 h-1 rounded-full bg-primary animate-pulse" />
              生成中
            </span>
          )}
        </div>

        {/* 推理过程 */}
        {!isUser && message.reasoning && (
          <details className="mb-2 rounded-md border border-border bg-muted/50 text-sm">
            <summary className="cursor-pointer px-3 py-2 text-muted-foreground flex items-center gap-1 select-none">
              <DownOutlined style={{ fontSize: 14 }} />
              推理过程
            </summary>
            <div className="px-3 pb-3 whitespace-pre-wrap text-muted-foreground">
              {message.reasoning}
            </div>
          </details>
        )}

        {/* 消息气泡 */}
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            isUser
              ? 'btn-primary rounded-tr-sm font-medium'
              : message.isError
                ? 'bg-error-soft text-error border border-error/30 rounded-tl-sm'
                : 'bg-card border border-border rounded-tl-sm'
          }`}
        >
          {showPlaceholder ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" style={{ animationDelay: '0.2s' }} />
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" style={{ animationDelay: '0.4s' }} />
            </span>
          ) : isUser ? (
            isEditing ? (
              <div className="flex flex-col gap-2 min-w-[240px]">
                <textarea
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commitEdit(); }
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  rows={Math.min(8, Math.max(2, editValue.split('\n').length))}
                  className="input resize-none bg-white/95 text-foreground min-w-[240px]"
                />
                <div className="flex items-center justify-end gap-2">
                  <Button onClick={cancelEdit} type="text" size="small">取消</Button>
                  <Button
                    onClick={commitEdit}
                    disabled={!editValue.trim() || editValue.trim() === message.content}
                    type="text"
                    size="small"
                  >
                    <CheckOutlined />
                    发送
                  </Button>
                </div>
              </div>
            ) : (
              <span className="whitespace-pre-wrap break-words">{message.content}</span>
            )
          ) : message.isError ? (
            <span className="flex items-start gap-2">
              <ExclamationCircleOutlined style={{ fontSize: 16 }} className="mt-0.5 shrink-0" />
              <span className="whitespace-pre-wrap break-words">{message.content}</span>
            </span>
          ) : (
            <div className="chat-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex, [rehypeHighlight, { detect: true, ignoreMissing: true }]]}
                components={{
                  pre: ({ children }) => <pre className="group/code relative">{children}</pre>,
                  code: ({ className, children, ...props }) => {
                    const text = String(children ?? '');
                    const isBlock = /language-/.test(className || '');
                    if (isBlock) {
                      // 提取语言名
                      const lang = (className || '').match(/language-(\w+)/)?.[1] || '代码';
                      return (
                        <>
                          <div className="code-block-header">
                            <span className="text-[11px] text-muted-foreground">{lang}</span>
                          </div>
                          <code className={className} {...props}>{children}</code>
                          <CodeCopyButton code={text.replace(/\n$/, '')} />
                        </>
                      );
                    }
                    return <code className={className} {...props}>{children}</code>;
                  },
                }}
              >
                {normalizeContent(message.content, isStreaming)}
              </ReactMarkdown>
              {isStreaming && <StreamingCursor />}
            </div>
          )}
        </div>

        {/* 用户消息操作栏：复制 / 编辑 */}
        {isUser && !isEditing && canEdit && (
          <div className="flex items-center gap-1 mt-1.5">
            <Tooltip title="复制">
              <Button
                onClick={handleCopy}
                type="text"
                size="small"
                className="text-muted-foreground hover:text-primary"
              >
                <CopyOutlined />
              </Button>
            </Tooltip>
            <Tooltip title="编辑">
              <Button
                onClick={startEdit}
                type="text"
                size="small"
                className="text-muted-foreground hover:text-primary"
              >
                <EditOutlined />
              </Button>
            </Tooltip>
          </div>
        )}

        {/* 操作栏：复制 / 重试 / 反馈（仅助手消息且非流式时显示） */}
        {!isUser && !isStreaming && !message.isError && message.content && (
          <div className={`flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'justify-end' : ''}`}>
            <Tooltip title="复制">
              <Button
                onClick={handleCopy}
                type="text"
                size="small"
                className="text-muted-foreground hover:text-primary"
              >
                <CopyOutlined />
              </Button>
            </Tooltip>
            {showRetry && onRetry && (
              <Tooltip title="重新生成">
                <Button
                  onClick={onRetry}
                  type="text"
                  size="small"
                  className="text-muted-foreground hover:text-primary"
                >
                  <ReloadOutlined />
                </Button>
              </Tooltip>
            )}
            <Tooltip title="有帮助">
              <Button
                onClick={() => handleFeedback('up')}
                type="text"
                size="small"
                className={feedback === 'up' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}
              >
                <LikeOutlined />
              </Button>
            </Tooltip>
            <Tooltip title="无帮助">
              <Button
                onClick={() => handleFeedback('down')}
                type="text"
                size="small"
                className={feedback === 'down' ? 'text-accent' : 'text-muted-foreground hover:text-accent'}
              >
                <DislikeOutlined />
              </Button>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );
}

/** 流式输出光标：在内容末尾闪烁的竖线 */
function StreamingCursor() {
  return (
    <span
      className="inline-block w-2 h-4 ml-0.5 align-middle bg-primary animate-pulse rounded-sm"
      aria-hidden="true"
    />
  );
}

/**
 * 规范化内容：
 * 1. 将 DeepSeek 模型常用的 \[...\] / \(...\) LaTeX 分隔符转换为 $$...$$ / $...$
 *    以兼容 remark-math 插件
 * 2. 流式模式下补全未闭合的公式/代码块，避免 KaTeX 渲染崩溃
 */
function normalizeContent(content: string, isStreaming: boolean): string {
  let result = content;

  // 将 LaTeX 定界符转换为 remark-math 标准格式
  // \[...\] → $$...$$（块级公式）
  result = result.replace(/\\\[/g, '$$');
  result = result.replace(/\\\]/g, '$$');
  // \(...\) → $...$（行内公式）
  result = result.replace(/\\\(/g, '$');
  result = result.replace(/\\\)/g, '$');

  if (!isStreaming) return result;

  // 处理未闭合的代码块 ```
  const codeBlockDelim = '```';
  const codeBlockCount = result.split(codeBlockDelim).length - 1;
  if (codeBlockCount % 2 !== 0) {
    result += codeBlockDelim;
  }

  // 处理未闭合的块级公式 $$
  const blockMathDelim = '$$';
  const blockMathCount = result.split(blockMathDelim).length - 1;
  if (blockMathCount % 2 !== 0) {
    result += blockMathDelim;
  }

  return result;
}