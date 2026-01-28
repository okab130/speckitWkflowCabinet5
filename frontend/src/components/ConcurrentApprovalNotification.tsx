import React, { useEffect } from 'react';
import { notification } from 'antd';
import { WarningOutlined } from '@ant-design/icons';

export interface ConcurrentApprovalEvent {
  applicationId: string;
  action: string;
  actorName: string;
  timestamp: string;
}

interface ConcurrentApprovalNotificationProps {
  event: ConcurrentApprovalEvent | null;
  onClose?: () => void;
}

const ConcurrentApprovalNotification: React.FC<ConcurrentApprovalNotificationProps> = ({
  event,
  onClose,
}) => {
  useEffect(() => {
    if (event) {
      notification.warning({
        message: '同時編集が検出されました',
        description: `${event.actorName}さんがこの申請を${event.action}しました。最新の状態を確認してください。`,
        icon: <WarningOutlined style={{ color: '#faad14' }} />,
        duration: 6,
        placement: 'topRight',
        onClose: () => {
          if (onClose) {
            onClose();
          }
        },
      });
    }
  }, [event, onClose]);

  return null; // This is a notification-only component
};

export default ConcurrentApprovalNotification;

/**
 * Utility function to show concurrent approval notification
 */
export const showConcurrentApprovalNotification = (event: ConcurrentApprovalEvent) => {
  notification.warning({
    message: '同時編集が検出されました',
    description: `${event.actorName}さんがこの申請を${event.action}しました。最新の状態を確認してください。`,
    icon: <WarningOutlined style={{ color: '#faad14' }} />,
    duration: 6,
    placement: 'topRight',
  });
};
