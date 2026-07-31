import { Session } from '../types';
import { APP_CONFIG } from '../config';

/**
 * 将会话导出为 Markdown 文本
 */
export function sessionToMarkdown(session: Session): string {
  const lines: string[] = [];
  lines.push(`# ${session.title || '未命名对话'}`);
  lines.push('');
  lines.push(`> 由 ${APP_CONFIG.name} 生成`);
  const created = new Date(session.createdAt).toLocaleString('zh-CN');
  const updated = new Date(session.updatedAt).toLocaleString('zh-CN');
  lines.push(`> 创建时间：${created}`);
  lines.push(`> 最后更新：${updated}`);
  lines.push(`> 模型：${session.model}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  for (const m of session.messages) {
    const role = m.role === 'user' ? '🙋 我' : '🎓 智学 Agent';
    const time = new Date(m.timestamp).toLocaleString('zh-CN');
    lines.push(`### ${role}`);
    lines.push(`*${time}*`);
    lines.push('');
    if (m.isError) {
      lines.push(`> ⚠️ ${m.content}`);
    } else {
      lines.push(m.content);
    }
    if (m.reasoning) {
      lines.push('');
      lines.push('<details><summary>推理过程</summary>');
      lines.push('');
      lines.push(m.reasoning);
      lines.push('');
      lines.push('</details>');
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 触发浏览器下载文件
 */
export function downloadText(filename: string, text: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/** 安全文件名：去除非法字符 */
export function safeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 50) || '对话';
}

/** 导出会话为 Markdown 文件 */
export function exportSessionAsMarkdown(session: Session) {
  const md = sessionToMarkdown(session);
  const filename = `${safeFilename(session.title)}.md`;
  downloadText(filename, md);
}
