import { Drawer, Slider, Select, Typography, Space, Card, Button } from 'antd';
import {
  CloseOutlined,
  ApiOutlined,
  ExperimentOutlined,
  LineHeightOutlined,
  SlidersOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { ModelOption, Session } from '../types';
import { Settings } from '../hooks/useSettings';

const { Text } = Typography;

interface RightPanelProps {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  models: ModelOption[];
  currentSession: Session | undefined;
  onModelChange: (model: string) => void;
}

export function RightPanel({
  open, onClose, settings, models, currentSession, onModelChange,
}: RightPanelProps) {
  return (
    <Drawer
      title={
        <Space>
          <SlidersOutlined />
          <span>会话设置</span>
        </Space>
      }
      open={open}
      onClose={onClose}
      placement="right"
      size={320}
      extra={
        <Button type="text" icon={<CloseOutlined />} onClick={onClose} />
      }
    >
      {/* 模型选择 */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>
          <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <ApiOutlined style={{ marginRight: 4 }} />
            模型
          </Text>
        </div>
        <Select
          value={settings.model}
          onChange={onModelChange}
          style={{ width: '100%' }}
          options={models.map(m => ({
            value: m.id,
            label: (
              <div>
                <div>{m.name}</div>
                <Text type="secondary" style={{ fontSize: 11 }}>{m.description}</Text>
              </div>
            ),
          }))}
        />
      </div>

      {/* 参数设置 */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8 }}>
          <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <SlidersOutlined style={{ marginRight: 4 }} />
            参数
          </Text>
        </div>

        {/* 温度 */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <ExperimentOutlined style={{ color: '#999' }} />
              温度
            </Text>
            <Text style={{ fontSize: 12, fontWeight: 500, fontVariant: 'tabular-nums' }}>
              {settings.temperature.toFixed(2)}
            </Text>
          </div>
          <Slider
            min={0}
            max={2}
            step={0.05}
            value={settings.temperature}
            onChange={settings.setTemperature}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <Text type="secondary" style={{ fontSize: 10 }}>精确</Text>
            <Text type="secondary" style={{ fontSize: 10 }}>平衡</Text>
            <Text type="secondary" style={{ fontSize: 10 }}>创意</Text>
          </div>
        </div>

        {/* 最大长度 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <LineHeightOutlined style={{ color: '#999' }} />
              最大长度
            </Text>
            <Text style={{ fontSize: 12, fontWeight: 500, fontVariant: 'tabular-nums' }}>
              {settings.maxTokens}
            </Text>
          </div>
          <Slider
            min={256}
            max={8192}
            step={256}
            value={settings.maxTokens}
            onChange={settings.setMaxTokens}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <Text type="secondary" style={{ fontSize: 10 }}>256</Text>
            <Text type="secondary" style={{ fontSize: 10 }}>4096</Text>
            <Text type="secondary" style={{ fontSize: 10 }}>8192</Text>
          </div>
        </div>
      </div>

      {/* 当前会话信息 */}
      {currentSession && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <HistoryOutlined style={{ marginRight: 4 }} />
              当前会话
            </Text>
          </div>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text type="secondary">标题</Text>
              <Text style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180, marginLeft: 8 }}>{currentSession.title}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text type="secondary">消息数</Text>
              <Text style={{ fontWeight: 500, fontVariant: 'tabular-nums' }}>{currentSession.messages.length}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text type="secondary">模型</Text>
              <Text style={{ fontWeight: 500 }}>{currentSession.model}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text type="secondary">创建时间</Text>
              <Text style={{ fontWeight: 500 }}>{formatDateTime(currentSession.createdAt)}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text type="secondary">更新时间</Text>
              <Text style={{ fontWeight: 500 }}>{formatDateTime(currentSession.updatedAt)}</Text>
            </div>
          </Card>
        </div>
      )}

      {/* 说明 */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ backgroundColor: 'rgba(0,0,0,0.02)', borderColor: 'rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', gap: 8, fontSize: 11, lineHeight: 1.5 }}>
          <InfoCircleOutlined style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
          <Text type="secondary" style={{ fontSize: 11 }}>
            参数调整会影响下一次发送的消息。温度越高回答越发散，越低越严谨；
            最大长度限制单次回复的 Token 数量。
          </Text>
        </div>
      </Card>
    </Drawer>
  );
}

function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}