import React, { useState, useEffect } from 'react';
import { Card, Tabs, Table, Button, Space, message, Tag } from 'antd';
import { ReloadOutlined, EyeOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import registrationService from '../../services/registrationService';
import {
  PartnerRegistrationRequest,
  EndUserRegistrationRequest,
  RequestStatus,
} from '../../types/registration';

/**
 * Pending Registrations Page Component
 * Admin page to view and manage pending registration requests
 */
const PendingRegistrationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'partner' | 'enduser'>('partner');
  const [partnerRegistrations, setPartnerRegistrations] = useState<
    PartnerRegistrationRequest[]
  >([]);
  const [endUserRegistrations, setEndUserRegistrations] = useState<
    EndUserRegistrationRequest[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRegistrations();
  }, []);

  const loadRegistrations = async () => {
    setLoading(true);
    try {
      const [partners, endUsers] = await Promise.all([
        registrationService.getPendingPartnerRegistrations(),
        registrationService.getPendingEndUserRegistrations(),
      ]);
      setPartnerRegistrations(partners);
      setEndUserRegistrations(endUsers);
    } catch (error) {
      message.error('登録申請の取得に失敗しました');
      console.error('[PendingRegistrationsPage] Failed to load registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, type: 'partner' | 'enduser') => {
    try {
      await registrationService.approveRegistration(id, type);
      message.success('登録申請を承認しました');
      loadRegistrations();
    } catch (error) {
      message.error('承認処理に失敗しました');
      console.error('[PendingRegistrationsPage] Failed to approve:', error);
    }
  };

  const handleReject = async (id: string, type: 'partner' | 'enduser') => {
    // TODO: Show modal to input rejection reason
    const reason = '要件を満たしていません'; // Placeholder
    try {
      await registrationService.rejectRegistration(id, type, reason);
      message.success('登録申請を却下しました');
      loadRegistrations();
    } catch (error) {
      message.error('却下処理に失敗しました');
      console.error('[PendingRegistrationsPage] Failed to reject:', error);
    }
  };

  const handleView = (record: PartnerRegistrationRequest | EndUserRegistrationRequest) => {
    // TODO: Open RegistrationDetailModal
    console.log('View registration:', record);
    message.info('詳細モーダルは実装予定です');
  };

  const getStatusTag = (status: RequestStatus) => {
    const statusConfig = {
      [RequestStatus.PENDING]: { color: 'processing', text: '承認待ち' },
      [RequestStatus.APPROVED]: { color: 'success', text: '承認済み' },
      [RequestStatus.REJECTED]: { color: 'error', text: '却下' },
    };
    const config = statusConfig[status];
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const partnerColumns: ColumnsType<PartnerRegistrationRequest> = [
    {
      title: '企業名',
      dataIndex: 'companyName',
      key: 'companyName',
      width: 200,
    },
    {
      title: '担当者メール',
      dataIndex: 'contact1Email',
      key: 'contact1Email',
      width: 200,
    },
    {
      title: 'ステータス',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: RequestStatus) => getStatusTag(status),
    },
    {
      title: '申請日時',
      dataIndex: 'requestedAt',
      key: 'requestedAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('ja-JP'),
    },
    {
      title: 'アクション',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            詳細
          </Button>
          {record.status === RequestStatus.PENDING && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                onClick={() => handleApprove(record.id, 'partner')}
              >
                承認
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleReject(record.id, 'partner')}
              >
                却下
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const endUserColumns: ColumnsType<EndUserRegistrationRequest> = [
    {
      title: '氏名',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 150,
    },
    {
      title: 'メールアドレス',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: 'ステータス',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: RequestStatus) => getStatusTag(status),
    },
    {
      title: '申請日時',
      dataIndex: 'requestedAt',
      key: 'requestedAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('ja-JP'),
    },
    {
      title: 'アクション',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            詳細
          </Button>
          {record.status === RequestStatus.PENDING && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                onClick={() => handleApprove(record.id, 'enduser')}
              >
                承認
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleReject(record.id, 'enduser')}
              >
                却下
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'partner',
      label: 'パートナー企業',
      children: (
        <Table
          columns={partnerColumns}
          dataSource={partnerRegistrations}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `合計 ${total} 件`,
          }}
          onRow={(record) => ({
            onClick: () => handleView(record),
            style: { cursor: 'pointer' },
          })}
        />
      ),
    },
    {
      key: 'enduser',
      label: 'エンドユーザー',
      children: (
        <Table
          columns={endUserColumns}
          dataSource={endUserRegistrations}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `合計 ${total} 件`,
          }}
          onRow={(record) => ({
            onClick: () => handleView(record),
            style: { cursor: 'pointer' },
          })}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="登録申請管理"
        extra={
          <Button
            icon={<ReloadOutlined />}
            onClick={loadRegistrations}
            loading={loading}
          >
            更新
          </Button>
        }
      >
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          onChange={(key) => setActiveTab(key as 'partner' | 'enduser')}
        />
      </Card>
    </div>
  );
};

export default PendingRegistrationsPage;
