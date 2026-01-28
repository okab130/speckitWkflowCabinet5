import React from 'react';
import { Modal, Button } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

/**
 * Confirmation Dialog Component
 * 
 * Features:
 * - Reusable confirmation modal
 * - Destructive action handling
 * - Safe and cancel buttons
 * - Custom messages and titles
 * - Loading state support
 */

interface ConfirmDialogProps {
  /**
   * Dialog visibility state
   */
  visible: boolean;
  
  /**
   * Dialog title
   */
  title: string;
  
  /**
   * Dialog message/description
   */
  message: string;
  
  /**
   * Confirm button text
   */
  okText?: string;
  
  /**
   * Cancel button text
   */
  cancelText?: string;
  
  /**
   * Confirm button danger style (for destructive actions)
   */
  danger?: boolean;
  
  /**
   * Whether action is in progress
   */
  loading?: boolean;
  
  /**
   * Callback when confirmed
   */
  onConfirm: () => void | Promise<void>;
  
  /**
   * Callback when cancelled
   */
  onCancel: () => void;
}

/**
 * ConfirmDialog Component
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  okText = '確認',
  cancelText = 'キャンセル',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  const [isConfirming, setIsConfirming] = React.useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error('Confirmation error:', error);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <Modal
      title={
        danger && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
            {title}
          </div>
        )
      }
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button
          key="cancel"
          onClick={onCancel}
          disabled={isConfirming || loading}
        >
          {cancelText}
        </Button>,
        <Button
          key="ok"
          type={danger ? 'primary' : 'default'}
          danger={danger}
          onClick={handleConfirm}
          loading={isConfirming || loading}
        >
          {okText}
        </Button>,
      ]}
      centered
    >
      <p style={{ whiteSpace: 'pre-wrap' }}>{message}</p>
    </Modal>
  );
};

/**
 * Delete Confirmation Dialog
 */
export const DeleteConfirmDialog: React.FC<Omit<ConfirmDialogProps, 'title' | 'danger' | 'okText'>> = (props) => {
  return (
    <ConfirmDialog
      {...props}
      title="削除確認"
      okText="削除"
      danger
    />
  );
};

/**
 * Action Confirmation Dialog
 */
export const ActionConfirmDialog: React.FC<Omit<ConfirmDialogProps, 'danger'>> = (props) => {
  return <ConfirmDialog {...props} danger={false} />;
};

export default ConfirmDialog;
