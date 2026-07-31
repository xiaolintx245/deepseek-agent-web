import { useState } from 'react';
import {
  KeyOutlined, EyeOutlined, EyeInvisibleOutlined, LinkOutlined,
  CheckCircleOutlined, CloseCircleOutlined, ExperimentOutlined, MessageOutlined,
} from '@ant-design/icons';
import { Form, Input, Select, Button, Card, Typography, Tag, Space } from 'antd';
import { ModelOption } from '../types';
import { Settings } from '../hooks/useSettings';
import { APP_CONFIG } from '../config';

const { Text, Title } = Typography;

interface SettingsPageProps {
  settings: Settings;
  models: ModelOption[];
}

export function SettingsPage({ settings, models }: SettingsPageProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const hasKey = !!settings.apiKey.trim();

  const testConnection = async () => {
    if (!hasKey) { setTestResult({ ok: false, message: '请先填写 API Key' }); return; }
    setTesting(true);
    setTestResult(null);
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: settings.apiKey.trim(), model: settings.model, systemPrompt: '',
          messages: [{ role: 'user', content: '你好，请只回复两个字：连通' }],
        }),
      });
      if (!resp.ok || !resp.body) {
        let msg = `请求失败（${resp.status}）`;
        try { const j = await resp.json(); if (j?.error) msg = j.error; } catch { /* ignore */ }
        setTestResult({ ok: false, message: msg });
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = ''; let got = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          try {
            const data = JSON.parse(t.slice(5).trim());
            if (data.type === 'text' && data.content) got = true;
            if (data.type === 'error') { setTestResult({ ok: false, message: data.message }); return; }
          } catch { /* ignore */ }
        }
      }
      setTestResult(got ? { ok: true, message: '连接成功，API Key 有效' } : { ok: false, message: '未收到响应' });
    } catch (e: any) {
      setTestResult({ ok: false, message: `连接失败：${e?.message || String(e)}` });
    } finally {
      setTesting(false);
    }
  };

  const handleValuesChange = (changedValues: Record<string, unknown>) => {
    if ('apiKey' in changedValues) settings.setApiKey(changedValues.apiKey as string);
    if ('model' in changedValues) settings.setModel(changedValues.model as string);
    if ('systemPrompt' in changedValues) settings.setSystemPrompt(changedValues.systemPrompt as string);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto w-full px-6 py-8 space-y-6 animate-fade-in">
        {/* 页面标题 */}
        <div className="border-b border-border pb-4">
          <Title level={4} style={{ margin: 0 }}>设置</Title>
          <Text type="secondary" style={{ marginTop: 4, display: 'block' }}>
            配置你的 DeepSeek API Key 与对话偏好。所有信息仅保存在本地浏览器中。
          </Text>
        </div>

        <Form
          layout="vertical"
          initialValues={{
            apiKey: settings.apiKey,
            model: settings.model,
            systemPrompt: settings.systemPrompt,
          }}
          onValuesChange={handleValuesChange}
        >
          {/* API Key */}
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Space orientation="vertical" style={{ width: '100%' }} size="middle">
              <Space>
                <KeyOutlined style={{ fontSize: 16, color: '#1677ff' }} />
                <Text strong>DeepSeek API Key</Text>
              </Space>
              <Form.Item name="apiKey" style={{ marginBottom: 0 }}>
                <Input.Password
                  placeholder="sk-..."
                  iconRender={(visible) => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)}
                />
              </Form.Item>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <a
                  href={APP_CONFIG.keyHelpUrl} target="_blank" rel="noreferrer"
                  style={{ fontSize: 12 }}
                >
                  <Space size={4}>
                    如何获取 API Key
                    <LinkOutlined style={{ fontSize: 12 }} />
                  </Space>
                </a>
                <Button
                  onClick={testConnection}
                  loading={testing}
                  disabled={!hasKey}
                  size="small"
                >
                  测试连接
                </Button>
              </div>
              {testResult && (
                <Tag
                  color={testResult.ok ? 'success' : 'error'}
                  icon={testResult.ok ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                >
                  {testResult.message}
                </Tag>
              )}
            </Space>
          </Card>

          {/* 默认模型 */}
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Space orientation="vertical" style={{ width: '100%' }} size="middle">
              <Space>
                <ExperimentOutlined style={{ fontSize: 16, color: '#1677ff' }} />
                <Text strong>默认模型</Text>
              </Space>
              <Form.Item name="model" style={{ marginBottom: 0 }}>
                <Select
                  options={models.map((m) => ({
                    value: m.id,
                    label: `${m.name} — ${m.description}`,
                  }))}
                />
              </Form.Item>
            </Space>
          </Card>

          {/* 系统提示词 */}
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Space orientation="vertical" style={{ width: '100%' }} size="middle">
              <Space>
                <MessageOutlined style={{ fontSize: 16, color: '#1677ff' }} />
                <Text strong>系统提示词（System Prompt）</Text>
              </Space>
              <Form.Item name="systemPrompt" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={5}
                  placeholder="定义 AI 的角色与行为…"
                />
              </Form.Item>
              <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.6 }}>
                该提示词会作为对话的第一条 system 消息，影响 AI 的整体风格。留空则使用默认的校园学习助手设定。
              </Text>
            </Space>
          </Card>
        </Form>
      </div>
    </div>
  );
}