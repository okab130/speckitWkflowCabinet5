import React, { useState } from 'react';
import { Modal, Descriptions, Button, Input, message, Tag, Space } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import {
  PartnerRegistrationRequest,
  EndUserRegistrationRequest,
  RequestStatus,
} from '../types/registration';
import registrationService from '../services/registrationService';

const { TextArea } = Input;

interface RegistrationDetailModalProps {
  visible: boolean;
  onClose: () => void;
  registration: PartnerRegistrationRequest | EndUserRegistrationRequest | null;
  type: 'partner' | 'enduser';
  onSuccess?: () => void;
}

const RegistrationDetailModal: React.FC<RegistrationDetailModalProps> = ({
  visible,
  onClose,
  registration,
  type,
  onSuccess,
}) => {
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    if (!registration) return;

    setLoading(true);
    try {
      const response = await registrationService.approveRegistration(registration.id, type);
      message.success(response.message || '承認しました');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || '承認に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!registration || !rejectionReason.trim()) {
      message.warning('却下理由を入力してください');
      return;
    }

    setLoading(true);
    try {
      const response = await registrationService.rejectRegistration(
        registration.id,
        type,
        rejectionReason
      );
      message.success(response.message || '却下しました');
      if (onSuccess) onSuccess();
      setShowRejectInput(false);
      setRejectionReason('');
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || '却下に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: RequestStatus) => {
    const statusConfig = {
      [RequestStatus.PENDING]: { color: 'processing', label: '承認待ち' },
      [RequestStatus.APPROVED]: { color: 'success', label: '承認済み' },
      [RequestStatus.REJECTED]: { color: 'error', label: '却下' },
    };
    const config = statusConfig[status];
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  const renderPartnerDetails = (reg: PartnerRegistrationRequest) => (
    <>
      <Descriptions.Item label="ステータス" span={3}>
        {getStatusTag(reg.status)}
      </Descriptions.Item>
      <Descriptions.Item label="企業名" span={3}>
        {reg.companyName}
      </Descriptions.Item>
      <Descriptions.Item label="企業住所" span={3}>
        {reg.companyAddress}
      </Descriptions.Item>
      <Descriptions.Item label="PDFパスワード" span={3}>
        {reg.pdfEncryptionPassword}
      </Descriptions.Item>
      
      <Descriptions.Item label="担当者1氏名" span={3}>
        {reg.contact1Name}
      </Descriptions.Item>
      <Descriptions.Item label="担当者1メール" span={3}>
        {reg.contact1Email}
      </Descriptions.Item>
      <Descriptions.Item label="担当者1電話番号" span={3}>
        {reg.contact1PhoneNumber}
      </Descriptions.Item>

      {reg.contact2Name && (
        <>
          <Descriptions.Item label="担当者2氏名" span={3}>
            {reg.contact2Name}
          </Descriptions.Item>
          <Descriptions.Item label="担当者2メール" span={3}>
            {reg.contact2Email}
          </Descriptions.Item>
          <Descriptions.Item label="担当者2電話番号" span={3}>
            {reg.contact2PhoneNumber}
          </Descriptions.Item>
        </>
      )}

      {reg.contact3Name && (
        <>
          <Descriptions.Item label="担当者3氏名" span={3}>
            {reg.contact3Name}
          </Descriptions.Item>
          <Descriptions.Item label="担当者3メール" span={3}>
            {reg.contact3Email}
          </Descriptions.Item>
          <Descriptions.Item label="担当者3電話番号" span={3}>
            {reg.contact3PhoneNumber}
          </Descriptions.Item>
        </>
      )}

      <Descriptions.Item label="申請日時" span={3}>
        {new Date(reg.requestedAt).toLocaleString('ja-JP')}
      </Descriptions.Item>
      {reg.processedAt && (
        <Descriptions.Item label="処理日時" span={3}>
          {new Date(reg.processedAt).toLocaleString('ja-JP')}
        </Descriptions.Item>
      )}
      {reg.rejectionReason && (
        <Descriptions.Item label="却下理由" span={3}>
          {reg.rejectionReason}
        </Descriptions.Item>
      )}
    </>
  );

  const renderEndUserDetails = (reg: EndUserRegistrationRequest) => (
    <>
      <Descriptions.Item label="ステータス" span={3}>
        {getStatusTag(reg.status)}
      </Descriptions.Item>
      <Descriptions.Item label="氏名" span={3}>
        {reg.fullName}
      </Descriptions.Item>
      <Descriptions.Item label="メールアドレス" span={3}>
        {reg.email}
      </Descriptions.Item>
      <Descriptions.Item label="生年月日" span={3}>
        {reg.birthDate}
      </Descriptions.Item>
      <Descriptions.Item label="住所" span={3}>
        {reg.address}
      </Descriptions.Item>
      <Descriptions.Item label="PDFパスワード" span={3}>
        {reg.pdfEncryptionPassword}
      </Descriptions.Item>
      <Descriptions.Item label="申請日時" span={3}>
        {new Date(reg.requestedAt).toLocaleString('ja-JP')}
      </Descriptions.Item>
      {reg.processedAt && (
        <Descriptions.Item label="処理日時" span={3}>
          {new Date(reg.processedAt).toLocaleString('ja-JP')}
        </Descriptions.Item>
      )}
      {reg.rejectionReason && (
        <Descriptions.Item label="却下理由" span={3}>
          {reg.rejectionReason}
        </Descriptions.Item>
      )}
    </>
  );

  const renderFooter = () => {
    if (!registration || registration.status !== RequestStatus.PENDING) {
      return [
        <Button key="close" onClick={onClose}>
          閉じる
        </Button>,
      ];
    }

    if (showRejectInput) {
      return [
        <Button key="cancel" onClick={() => setShowRejectInput(false)}>
          キャンセル
        </Button>,
        <Button
          key="confirm-reject"
          danger
          type="primary"
          onClick={handleReject}
          loading={loading}
          disabled={!rejectionReason.trim()}
        >
          却下確定
        </Button>,
      ];
    }

    return [
      <Button key="close" onClick={onClose}>
        閉じる
      </Button>,
      <Button
        key="reject"
        danger
        icon={<CloseOutlined />}
        onClick={() => setShowRejectInput(true)}
        loading={loading}
      >
        却下
      </Button>,
      <Button
        key="approve"
        type="primary"
        icon={<CheckOutlined />}
        onClick={handleApprove}
        loading={loading}
      >
        承認
      </Button>,
    ];
  };

  return (
    <Modal
      title={type === 'partner' ? 'パートナー登録申請詳細' : 'エンドユーザー登録申請詳細'}
      open={visible}
      onCancel={onClose}
      footer={renderFooter()}
      width={800}
    >
      {registration && (
        <>
          <Descriptions bordered column={3} size="small">
            {type === 'partner'
              ? renderPartnerDetails(registration as PartnerRegistrationRequest)
              : renderEndUserDetails(registration as EndUserRegistrationRequest)}
          </Descriptions>

          {showRejectInput && (
            <Space direction="vertical" style={{ width: '100%', marginTop: 16 }}>
              <div>却下理由を入力してください：</div>
              <TextArea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="却下理由を入力..."
              />
            </Space>
          )}
        </>
      )}
    </Modal>
  );
};

export default RegistrationDetailModal;
