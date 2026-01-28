import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Tabs,
  Button,
  Space,
  Typography,
  Spin,
  message,
  Tag,
  Empty,
  Tooltip,
} from 'antd';
import {
  EyeOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { getPendingChanges } from '../../services/changeService';
import { ChangeRequest, ChangeStatus } from '../../types/changeRequest';
import ChangeDetailModal from '../../components/ChangeDetailModal';
import { useAuthStore } from '../../stores/authStore';

const { Title, Paragraph } = Typography;

interface TableChange extends ChangeRequest {
  key: string;
}

const PendingChangesPage: React.FC = () => {
  const { user } = useAuthStore();
  const [partnerChanges, setPartnerChanges] = useState<TableChange[]>([]);
  const [endUserChanges, setEndUserChanges] = useState<TableChange[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'partner' | 'enduser'>('partner');
  const [statusFilter, setStatusFilter] = useState<ChangeStatus | 'all'>(ChangeStatus.PENDING);
  const [selectedChange, setSelectedChange] = useState<ChangeRequest | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Load changes on component mount and when filters change
  useEffect(() => {
    loadChanges();
  }, [activeTab, statusFilter]);

  const loadChanges = async () => {
    setLoading(true);
    try {
      const status = statusFilter === 'all' ? undefined : statusFilter;
      const response = await getPendingChanges(
        activeTab,
        status as ChangeStatus | undefined
      );

      const changesWithKey = response.data.map((change: ChangeRequest, index: number) => ({
        ...change,
        key: `${change.id}-${index}`,
      }));

      if (activeTab === 'partner') {
        setPartnerChanges(changesWithKey);
      } else {
        setEndUserChanges(changesWithKey);
      }
    } catch (error) {
      message.error('変更内容の読み込みに失敗しました');
      console.error('Load changes failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: ChangeStatus) => {
    const statusConfig = {
      [ChangeStatus.PENDING]: { color: 'processing', text: '審査中' },
      [ChangeStatus.APPROVED]: { color: 'success', text: '承認済み' },
      [ChangeStatus.REJECTED]: { color: 'error', text: '却下' },
    };

    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const handleViewDetails = (change: TableChange) => {
    setSelectedChange(change);
    setModalVisible(true);
  };

  const handleRefresh = () => {
    loadChanges();
  };

  const columns: any = [
    {
      title: '変更内容',
      dataIndex: activeTab === 'partner' ? 'changeType' : 'fieldName',
      key: 'changeType',
      render: (text: string) => {
        const typeMap: { [key: string]: string } = {
          info_update: '情報更新',
          contact_add: '連絡先追加',
          contact_update: '連絡先更新',
          contact_delete: '連絡先削除',
          fullName: '氏名',
          birthDate: '生年月日',
          address: '住所',
          password: 'パスワード',
        };
        return <span>{typeMap[text] || text}</span>;
      },
    },
    {
      title: 'ステータス',
      dataIndex: 'status',
      key: 'status',
      render: (status: ChangeStatus) => getStatusTag(status),
      filters: [
        { text: '審査中', value: ChangeStatus.PENDING },
        { text: '承認済み', value: ChangeStatus.APPROVED },
        { text: '却下', value: ChangeStatus.REJECTED },
      ],
      onFilter: (value: ChangeStatus) => {
        setStatusFilter(value);
        return true;
      },
    },
    {
      title: '申請日時',
      dataIndex: 'requestedAt',
      key: 'requestedAt',
      render: (date: string) => new Date(date).toLocaleString('ja-JP'),
      sorter: (a: TableChange, b: TableChange) =>
        new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime(),
    },
    {
      title: '審査日時',
      dataIndex: 'reviewedAt',
      key: 'reviewedAt',
      render: (date?: string) => (date ? new Date(date).toLocaleString('ja-JP') : '-'),
    },
    {
      title: 'アクション',
      key: 'action',
      width: 100,
      render: (_: any, record: TableChange) => (
        <Tooltip title="詳細を表示">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
            size="small"
          >
            詳細
          </Button>
        </Tooltip>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <Title level={2}>
        <FilterOutlined style={{ marginRight: 8 }} />
        変更申請の管理
      </Title>

      <Card style={{ marginBottom: 24 }}>
        <Paragraph>
          パートナーおよびエンドユーザーからの情報変更申請を確認・審査できます。
        </Paragraph>

        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key as 'partner' | 'enduser');
            setStatusFilter(ChangeStatus.PENDING);
          }}
          items={[
            {
              key: 'partner',
              label: 'パートナー変更申請',
              children: (
                <div>
                  <Space style={{ marginBottom: 16 }}>
                    <Button
                      type={statusFilter === ChangeStatus.PENDING ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.PENDING)}
                    >
                      審査中
                    </Button>
                    <Button
                      type={statusFilter === ChangeStatus.APPROVED ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.APPROVED)}
                    >
                      承認済み
                    </Button>
                    <Button
                      type={statusFilter === ChangeStatus.REJECTED ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.REJECTED)}
                    >
                      却下
                    </Button>
                    <Button
                      type={statusFilter === 'all' ? 'primary' : 'default'}
                      onClick={() => setStatusFilter('all')}
                    >
                      すべて
                    </Button>
                    <Button onClick={handleRefresh}>更新</Button>
                  </Space>

                  <Spin spinning={loading}>
                    {partnerChanges.length === 0 ? (
                      <Empty
                        description="変更申請がありません"
                        style={{ marginTop: 50, marginBottom: 50 }}
                      />
                    ) : (
                      <Table
                        columns={columns}
                        dataSource={partnerChanges}
                        pagination={{
                          pageSize: 10,
                          showSizeChanger: true,
                          showTotal: (total) => `全${total}件`,
                        }}
                      />
                    )}
                  </Spin>
                </div>
              ),
            },
            {
              key: 'enduser',
              label: 'エンドユーザー変更申請',
              children: (
                <div>
                  <Space style={{ marginBottom: 16 }}>
                    <Button
                      type={statusFilter === ChangeStatus.PENDING ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.PENDING)}
                    >
                      審査中
                    </Button>
                    <Button
                      type={statusFilter === ChangeStatus.APPROVED ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.APPROVED)}
                    >
                      承認済み
                    </Button>
                    <Button
                      type={statusFilter === ChangeStatus.REJECTED ? 'primary' : 'default'}
                      onClick={() => setStatusFilter(ChangeStatus.REJECTED)}
                    >
                      却下
                    </Button>
                    <Button
                      type={statusFilter === 'all' ? 'primary' : 'default'}
                      onClick={() => setStatusFilter('all')}
                    >
                      すべて
                    </Button>
                    <Button onClick={handleRefresh}>更新</Button>
                  </Space>

                  <Spin spinning={loading}>
                    {endUserChanges.length === 0 ? (
                      <Empty
                        description="変更申請がありません"
                        style={{ marginTop: 50, marginBottom: 50 }}
                      />
                    ) : (
                      <Table
                        columns={columns}
                        dataSource={endUserChanges}
                        pagination={{
                          pageSize: 10,
                          showSizeChanger: true,
                          showTotal: (total) => `全${total}件`,
                        }}
                      />
                    )}
                  </Spin>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Detail Modal */}
      <ChangeDetailModal
        visible={modalVisible}
        change={selectedChange}
        onClose={() => {
          setModalVisible(false);
          setSelectedChange(null);
        }}
        onApproved={() => {
          loadChanges();
        }}
        onRejected={() => {
          loadChanges();
        }}
        isAdmin={user?.userType === 'admin'}
      />
    </div>
  );
};

export default PendingChangesPage;
