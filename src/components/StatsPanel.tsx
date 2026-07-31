import { FireOutlined, MessageOutlined, CalendarOutlined, AimOutlined } from '@ant-design/icons';
import { Card, Progress, Statistic, Typography } from 'antd';
import { LearningStats, DAILY_GOAL_COUNT } from '../hooks/useStats';

const { Text } = Typography;

interface StatsPanelProps {
  stats: LearningStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const items = [
    {
      icon: MessageOutlined,
      label: '对话',
      value: stats.totalSessions,
      color: 'rgb(var(--color-primary))',
      bg: 'bg-primary-soft',
    },
    {
      icon: AimOutlined,
      label: '提问',
      value: stats.totalQuestions,
      color: 'rgb(var(--color-accent))',
      bg: 'bg-accent-soft',
    },
    {
      icon: CalendarOutlined,
      label: '学习天',
      value: stats.learningDays,
      color: 'rgb(var(--color-highlight))',
      bg: 'bg-highlight-soft',
    },
    {
      icon: FireOutlined,
      label: '连续',
      value: stats.streak,
      color: 'rgb(var(--color-error))',
      bg: 'bg-error-soft',
    },
  ];

  return (
    <Card
      size="small"
      style={{ margin: '0 12px', marginBottom: 12 }}
      styles={{ body: { padding: 12 } }}
    >
      {/* 数据网格 */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {items.map((it) => (
          <div
            key={it.label}
            className="flex flex-col items-center text-center px-1 py-1.5 rounded-md bg-card"
          >
            <div className={`w-7 h-7 rounded-sm ${it.bg} flex items-center justify-center mb-0.5`}>
              <it.icon style={{ fontSize: 14, color: it.color }} />
            </div>
            <Statistic
              value={it.value}
              styles={{ content: { fontSize: 14, fontWeight: 700, lineHeight: 1.2, color: 'rgb(var(--color-foreground))' } }}
            />
            <Text type="secondary" style={{ fontSize: 10, lineHeight: 1.2, marginTop: 2 }}>
              {it.label}
            </Text>
          </div>
        ))}
      </div>

      {/* 今日目标进度条 */}
      <div>
        <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
          <Text type="secondary" style={{ fontSize: 11 }}>今日学习目标</Text>
          <Text style={{ fontSize: 11, fontWeight: 500, color: 'rgb(var(--color-foreground))' }}>
            {stats.todayProgress}%
          </Text>
        </div>
        <Progress
          percent={stats.todayProgress}
          showInfo={false}
          size="small"
          strokeColor="rgb(var(--color-primary))"
        />
        <Text type="secondary" style={{ fontSize: 10, display: 'block', marginTop: 4 }}>
          {stats.studiedToday
            ? `今日已提问，目标 ${DAILY_GOAL_COUNT} 个`
            : `今日还未开始，目标 ${DAILY_GOAL_COUNT} 个提问`}
        </Text>
      </div>
    </Card>
  );
}