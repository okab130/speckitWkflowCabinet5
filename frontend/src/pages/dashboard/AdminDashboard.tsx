import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Button, Space, Typography } from 'antd';
import { UserOutlined, FileTextOutlined, SettingOutlined, CheckCircleOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import registrationService from '../../services/registrationService';
import { getPendingChanges } from '../../services/changeService';
import { ChangeStatus } from '../../types/changeRequest';

const { Title } = Typography;

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [pendingChangesCount, setPendingChangesCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPendingCount();
  }, []);

  const loadPendingCount = async () => {
    setLoading(true);
    try {
      const [partnerReqs, enduserReqs, partnerChanges, endUserChanges] = await Promise.all([
        registrationService.getPendingPartnerRegistrations(),
        registrationService.getPendingEndUserRegistrations(),
        getPendingChanges('partner', ChangeStatus.PENDING),
        getPendingChanges('enduser', ChangeStatus.PENDING),
      ]);
      setPendingCount(partnerReqs.length + enduserReqs.length);
      setPendingChangesCount(partnerChanges.data.length + endUserChanges.data.length);
    } catch (error) {
      console.error('Failed to load pending counts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>管理者ダッシュボード</Title>
      <Typography.Paragraph>
        ようこそ、{user?.detail?.fullName || user?.email}さん
      </Typography.Paragraph>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="承認待ち登録申請"
              value={pendingCount}
              loading={loading}
              prefix={<FileTextOutlined />}
              suffix="件"
            />
            <Button
              type="primary"
              block
              style={{ marginTop: 16 }}
              onClick={() => navigate('/admin/registrations')}
            >
              申請一覧を表示
            </Button>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="承認待ち情報変更申請"
              value={pendingChangesCount}
              loading={loading}
              prefix={<EditOutlined />}
              suffix="件"
            />
            <Button
              type="primary"
              block
              style={{ marginTop: 16 }}
              onClick={() => navigate('/admin/changes')}
            >
              変更申請一覧を表示
            </Button>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="ユーザー管理"
              value="-"
              prefix={<UserOutlined />}
            />
            <Button
              block
              style={{ marginTop: 16 }}
              disabled
            >
              ユーザー管理（未実装）
            </Button>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="クイックアクション" bordered={false}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => navigate('/admin/registrations')}
              >
                登録申請を確認
              </Button>
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => navigate('/admin/changes')}
              >
                情報変更申請を確認
              </Button>
              <Button
                type="link"
                icon={<UserOutlined />}
                disabled
              >
                ユーザー一覧を表示（未実装）
              </Button>
              <Button
                type="link"
                icon={<SettingOutlined />}
                disabled
              >
                システム設定を編集（未実装）
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
