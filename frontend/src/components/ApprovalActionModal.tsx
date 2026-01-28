import React, { useState } from 'react';
import { Modal, Form, Input, Button, message, Alert } from 'antd';
import {
  approveApplication,
  rejectApplication,
  completeApplication,
  cancelApplication,
} from '../services/workflowService';

const { TextArea } = Input;

interface ApprovalActionModalProps {
  visible: boolean;
  actionType: 'approve' | 'reject' | 'complete' | 'cancel';
  applicationId: string;
  onClose: () => void;
  onComplete: () => void;
}

const ApprovalActionModal: React.FC<ApprovalActionModalProps> = ({
  visible,
  actionType,
  applicationId,
  onClose,
  onComplete,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [optimisticLockError, setOptimisticLockError] = useState(false);

  const getTitle = () => {
    switch (actionType) {
      case 'approve':
        return '申請を承認';
      case 'reject':
        return '申請を却下';
      case 'complete':
        return '作業完了';
      case 'cancel':
        return '申請をキャンセル';
      default:
        return '';
    }
  };

  const getConfirmText = () => {
    switch (actionType) {
      case 'approve':
        return 'この申請を承認しますか？';
      case 'reject':
        return 'この申請を却下しますか？却下理由を入力してください。';
      case 'complete':
        return '作業を完了としますか？';
      case 'cancel':
        return 'この申請をキャンセルしますか？理由を入力してください。';
      default:
        return '';
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      setOptimisticLockError(false);

      const comment = values.comment || '';

      switch (actionType) {
        case 'approve':
          await approveApplication(applicationId, comment);
          message.success('申請を承認しました');
          break;
        case 'reject':
          if (!comment.trim()) {
            message.error('却下理由を入力してください');
            return;
          }
          await rejectApplication(applicationId, comment);
          message.success('申請を却下しました');
          break;
        case 'complete':
          await completeApplication(applicationId, comment);
          message.success('作業を完了としました');
          break;
        case 'cancel':
          if (!comment.trim()) {
            message.error('キャンセル理由を入力してください');
            return;
          }
          await cancelApplication(applicationId, comment);
          message.success('申請をキャンセルしました');
          break;
      }

      form.resetFields();
      onComplete();
    } catch (error: any) {
      if (error.response?.status === 409) {
        // Optimistic lock conflict
        setOptimisticLockError(true);
        message.error('他のユーザーがこの申請を処理しました。最新の状態を確認してください。');
      } else {
        message.error(error.response?.data?.message || '処理に失敗しました');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setOptimisticLockError(false);
    onClose();
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          キャンセル
        </Button>,
        <Button
          key="submit"
          type={actionType === 'approve' || actionType === 'complete' ? 'primary' : 'default'}
          danger={actionType === 'reject' || actionType === 'cancel'}
          loading={loading}
          onClick={handleSubmit}
        >
          {actionType === 'approve' && '承認'}
          {actionType === 'reject' && '却下'}
          {actionType === 'complete' && '完了'}
          {actionType === 'cancel' && 'キャンセル'}
        </Button>,
      ]}
    >
      {optimisticLockError && (
        <Alert
          type="warning"
          message="同時編集検出"
          description="他のユーザーがこの申請を既に処理しています。ページを再読み込みして最新の状態を確認してください。"
          showIcon
          style={{ marginBottom: '16px' }}
          closable
          onClose={() => setOptimisticLockError(false)}
        />
      )}

      <Form form={form} layout="vertical">
        <p>{getConfirmText()}</p>

        <Form.Item
          label={
            actionType === 'reject' || actionType === 'cancel'
              ? `${actionType === 'reject' ? '却下' : 'キャンセル'}理由`
              : 'コメント（任意）'
          }
          name="comment"
          rules={
            actionType === 'reject' || actionType === 'cancel'
              ? [{ required: true, message: '理由を入力してください' }]
              : []
          }
        >
          <TextArea
            rows={4}
            placeholder={
              actionType === 'reject' || actionType === 'cancel'
                ? '理由を入力してください'
                : 'コメントを入力してください（任意）'
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ApprovalActionModal;
