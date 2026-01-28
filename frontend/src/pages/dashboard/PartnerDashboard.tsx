import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, Badge } from 'antd';
import { FolderOutlined, FileTextOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { getApplications } from '../../services/workflowService';
import { ApplicationStatus } from '../../types/workflow';

const { Title, Paragraph } = Typography;

const PartnerDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [applicationCount, setApplicationCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    // Load application counts
    const loadApplicationStats = async () => {
      try {
        const response = await getApplications({ limit: 100 });
        setApplicationCount(response.data.length);
        
        const pending = response.data.filter(
          (app: any) =>
            app.status === ApplicationStatus.SUBMITTED ||
            app.status === ApplicationStatus.RECEPTION_DONE
        ).length;
        setPendingCount(pending);
      } catch (error) {
        console.error('Failed to load application stats:', error);
      }
    };

    loadApplicationStats();
  }, []);

  const handleOpenCabinet = () => {
    const partnerId = user?.partnerId || user?.id || 'default';
    navigate(`/cabinet/browse?folder=partner/${partnerId}`);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>パートナーダッシュボード</Title>
      <Paragraph>
        ようこそ、{user?.detail?.fullName || user?.email}さん
      </Paragraph>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card
            title="マイキャビネット"
            bordered={false}
            extra={<FolderOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                貴社専用のキャビネット内の文書を閲覧・管理します。
              </Paragraph>
              <Button type="primary" onClick={handleOpenCabinet} block>
                キャビネットを開く
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title={
              <Space>
                <span>マイ申請</span>
                {pendingCount > 0 && (
                  <Badge count={pendingCount} style={{ backgroundColor: '#faad14' }} />
                )}
              </Space>
            }
            bordered={false}
            extra={<FileTextOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                貴社が提出した申請の状況を確認します。
              </Paragraph>
              <Button type="primary" onClick={() => navigate('/workflow/dashboard')} block>
                申請一覧を表示 ({applicationCount})
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card
            title="作業申請"
            bordered={false}
            extra={<PlusOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                新しい作業申請を提出します。
              </Paragraph>
              <Button type="default" onClick={() => navigate('/workflow/apply/work')} block>
                作業申請を提出
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="工事申請"
            bordered={false}
            extra={<PlusOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                新しい工事申請を提出します。
              </Paragraph>
              <Button type="default" onClick={() => navigate('/workflow/apply/construction')} block>
                工事申請を提出
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card
            title="プロフィール編集"
            bordered={false}
            extra={<EditOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                企業情報や連絡先を変更します。
              </Paragraph>
              <Button type="default" onClick={() => navigate('/profile/change/partner')} block>
                プロフィールを編集
              </Button>
            </Space>
          </Card>
        </Col>

        <Col span={24}>
          <Card title="お知らせ" bordered={false}>
            <Paragraph>
              現在、お知らせはありません。
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PartnerDashboard;
