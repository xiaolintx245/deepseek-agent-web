import { useState, useCallback } from 'react';
import { Check, Copy } from 'lucide-react';

export function CodeCopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  }, [code]);

  return (
    <button
      onClick={onCopy}
      className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-sm text-[11px] text-muted-foreground bg-muted/80 hover:bg-muted hover:text-foreground transition-colors duration-150 opacity-0 group-hover:opacity-100"
      title="复制代码"
    >
      {copied ? <Check size={12} className="text-success" /> : <Copy size={12} />}
      {copied ? '已复制' : '复制'}
    </button>
  );
}
