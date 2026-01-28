import React, { useState } from 'react';
import { Modal, Button, Space, Divider, Spin, message, Form, Input } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { ChangeRequest, ChangeStatus } from '../types/changeRequest';
import { approveChange, rejectChange } from '../services/changeService';

interface ChangeDetailModalProps {
  visible: boolean;
  change: ChangeRequest | null;
  onClose: () => void;
  onApproved?: () => void;
  onRejected?: () => void;
  isAdmin?: boolean;
}

const ChangeDetailModal: React.FC<ChangeDetailModalProps> = ({
  visible,
  change,
  onClose,
  onApproved,
  onRejected,
  isAdmin = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [approveComment, setApproveComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = async () => {
    setLoading(true);
    try {
      await approveChange(change!.id, approveComment);
      message.success('変更を承認しました');
      setApproveComment('');
      onApproved?.();
      onClose();
    } catch (error) {
      message.error('承認に失敗しました');
      console.error('Approve change failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      message.error('却下理由を入力してください');
      return;
    }

    setLoading(true);
    try {
      await rejectChange(change!.id, rejectReason);
      message.success('変更を却下しました');
      setRejectReason('');
      onRejected?.();
      onClose();
    } catch (error) {
      message.error('却下に失敗しました');
      console.error('Reject change failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!change) return null;

  const isApproved = change.status === ChangeStatus.APPROVED;
  const isRejected = change.status === ChangeStatus.REJECTED;
  const isPending = change.status === ChangeStatus.PENDING;

  return (
    <Modal
      title="変更内容の確認"
      open={visible}
      onCancel={onClose}
      width={700}
      footer={null}
      loading={loading}
    >
      <Spin spinning={loading}>
        <div style={{ marginBottom: 24 }}>
          {/* Status Badge */}
          <div style={{ marginBottom: 16 }}>
            {isApproved && (
              <Space>
                <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />
                <span style={{ color: '#52c41a', fontWeight: 'bold' }}>承認済み</span>
              </Space>
            )}
            {isRejected && (
              <Space>
                <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>却下</span>
              </Space>
            )}
            {isPending && (
              <span style={{ color: '#faad14', fontWeight: 'bold' }}>審査中</span>
            )}
          </div>

          <Divider />

          {/* Change Type */}
          <div style={{ marginBottom: 16 }}>
            <strong>変更タイプ:</strong> {change.fieldName || change.changeType}
          </div>

          {/* Current Value */}
          <div style={{ marginBottom: 16 }}>
            <strong>現在の値:</strong>
            <div
              style={{
                marginTop: 8,
                padding: '8px 12px',
                backgroundColor: '#f5f5f5',
                borderRadius: 4,
                fontFamily: 'monospace',
                wordBreak: 'break-word',
              }}
            >
              {typeof change.currentValue === 'object'
                ? JSON.stringify(change.currentValue, null, 2)
                : String(change.currentValue || '-')}
            </div>
          </div>

          {/* Requested Value */}
          <div style={{ marginBottom: 16 }}>
            <strong>変更内容:</strong>
            <div
              style={{
                marginTop: 8,
                padding: '8px 12px',
                backgroundColor: '#e6f7ff',
                borderRadius: 4,
                fontFamily: 'monospace',
                wordBreak: 'break-word',
              }}
            >
              {typeof change.requestedValue === 'object'
                ? JSON.stringify(change.requestedValue, null, 2)
                : String(change.requestedValue || '-')}
            </div>
          </div>

          {/* Request Comment */}
          {change.comment && (
            <div style={{ marginBottom: 16 }}>
              <strong>変更理由:</strong>
              <div style={{ marginTop: 8, padding: '8px 12px', backgroundColor: '#fafafa' }}>
                {change.comment}
              </div>
            </div>
          )}

          {/* Dates */}
          <div style={{ marginBottom: 16, fontSize: 12, color: '#999' }}>
            <div>申請日時: {new Date(change.requestedAt).toLocaleString('ja-JP')}</div>
            {change.reviewedAt && (
              <div>
                審査日時: {new Date(change.reviewedAt).toLocaleString('ja-JP')}
                {change.reviewedBy && ` (審査者: ${change.reviewedBy})`}
              </div>
            )}
          </div>

          {/* Rejection/Approval Reason */}
          {isApproved && change.reviewComment && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: '#52c41a' }}>承認コメント:</strong>
              <div
                style={{
                  marginTop: 8,
                  padding: '8px 12px',
                  backgroundColor: '#f6ffed',
                  borderRadius: 4,
                }}
              >
                {change.reviewComment}
              </div>
            </div>
          )}

          {isRejected && change.rejectionReason && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: '#ff4d4f' }}>却下理由:</strong>
              <div
                style={{
                  marginTop: 8,
                  padding: '8px 12px',
                  backgroundColor: '#fff1f0',
                  borderRadius: 4,
                }}
              >
                {change.rejectionReason}
              </div>
            </div>
          )}

          <Divider />

          {/* Admin Actions */}
          {isAdmin && isPending && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <Form layout="vertical">
                  <Form.Item label="承認コメント（オプション）">
                    <Input.TextArea
                      value={approveComment}
                      onChange={(e) => setApproveComment(e.target.value)}
                      placeholder="承認時のコメントを入力"
                      rows={3}
                    />
                  </Form.Item>
                </Form>
              </div>

              <Space style={{ marginBottom: 16, width: '100%' }}>
                <Button
                  type="primary"
                  onClick={handleApprove}
                  loading={loading}
                  block
                  icon={<CheckCircleOutlined />}
                >
                  承認する
                </Button>
              </Space>

              <div style={{ marginBottom: 16 }}>
                <Form layout="vertical">
                  <Form.Item label="却下理由（必須）">
                    <Input.TextArea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="却下理由を入力"
                      rows={3}
                    />
                  </Form.Item>
                </Form>
              </div>

              <Button
                type="primary"
                danger
                onClick={handleReject}
                loading={loading}
                block
                icon={<CloseCircleOutlined />}
              >
                却下する
              </Button>
            </div>
          )}
        </div>
      </Spin>
    </Modal>
  );
};

export default ChangeDetailModal;
