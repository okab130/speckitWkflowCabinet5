import React from 'react';
import { Timeline, Typography, Tag } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { WorkflowHistory, WorkflowAction } from '../types/workflow';

const { Text } = Typography;

interface ApplicationHistoryTimelineProps {
  history: WorkflowHistory[];
}

const ApplicationHistoryTimeline: React.FC<ApplicationHistoryTimelineProps> = ({ history }) => {
  const getActionIcon = (action: WorkflowAction) => {
    switch (action) {
      case WorkflowAction.APPROVE:
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case WorkflowAction.REJECT:
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      case WorkflowAction.DONE:
        return <CheckCircleOutlined style={{ color: '#1890ff' }} />;
      case WorkflowAction.CANCEL:
        return <CloseCircleOutlined style={{ color: '#faad14' }} />;
      default:
        return <ClockCircleOutlined />;
    }
  };

  const getActionText = (action: WorkflowAction) => {
    const actionMap: Record<WorkflowAction, string> = {
      [WorkflowAction.APPROVE]: '承認',
      [WorkflowAction.REJECT]: '却下',
      [WorkflowAction.DONE]: '完了',
      [WorkflowAction.CANCEL]: 'キャンセル',
    };
    return actionMap[action] || action;
  };

  const getActionColor = (action: WorkflowAction) => {
    const colorMap: Record<WorkflowAction, string> = {
      [WorkflowAction.APPROVE]: 'green',
      [WorkflowAction.REJECT]: 'red',
      [WorkflowAction.DONE]: 'blue',
      [WorkflowAction.CANCEL]: 'orange',
    };
    return colorMap[action] || 'default';
  };

  // Sort history by processed_at descending (newest first)
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.processed_at).getTime() - new Date(a.processed_at).getTime()
  );

  return (
    <Timeline mode="left">
      {sortedHistory.map((item, index) => (
        <Timeline.Item
          key={item.id}
          dot={getActionIcon(item.action)}
          color={getActionColor(item.action)}
        >
          <div>
            <div style={{ marginBottom: '8px' }}>
              <Tag color={getActionColor(item.action)}>{getActionText(item.action)}</Tag>
              <Text strong>{item.node_name}</Text>
            </div>
            <div style={{ marginBottom: '4px' }}>
              <UserOutlined style={{ marginRight: '8px' }} />
              <Text type="secondary">
                {item.actor?.full_name || item.actor?.email || '不明なユーザー'}
              </Text>
            </div>
            <div style={{ marginBottom: '4px' }}>
              <ClockCircleOutlined style={{ marginRight: '8px' }} />
              <Text type="secondary">
                {new Date(item.processed_at).toLocaleString('ja-JP', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </div>
            {item.comment && (
              <div style={{ marginTop: '8px', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                <Text>{item.comment}</Text>
              </div>
            )}
          </div>
        </Timeline.Item>
      ))}
    </Timeline>
  );
};

export default ApplicationHistoryTimeline;
