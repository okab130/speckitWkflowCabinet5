import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, Badge, Statistic } from 'antd';
import { FolderOutlined, FileTextOutlined, UploadOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { getApplications } from '../../services/workflowService';
import { ApplicationStatus } from '../../types/workflow';

const { Title, Paragraph } = Typography;

const InternalDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    // Load workflow task counts
    const loadWorkflowStats = async () => {
      try {
        const response = await getApplications({ limit: 100 });
        setTotalCount(response.data.length);
        
        // Count pending items that need action from internal users
        const pending = response.data.filter(
          (app: any) =>
            app.status === ApplicationStatus.SUBMITTED ||
            app.status === ApplicationStatus.RECEPTION_DONE ||
            app.status === ApplicationStatus.APPROVED
        ).length;
        setPendingCount(pending);
      } catch (error) {
        console.error('Failed to load workflow stats:', error);
      }
    };

    loadWorkflowStats();
  }, []);

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>社内ユーザーダッシュボード</Title>
      <Paragraph>
        ようこそ、{user?.detail?.fullName || user?.email}さん
      </Paragraph>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} md={8}>
          <Card
            title="ファイルアップロード"
            bordered={false}
            extra={<UploadOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                キャビネットに新しいファイルをアップロードします。
              </Paragraph>
              <Button type="primary" onClick={() => navigate('/cabinet/upload')} block>
                ファイルをアップロード
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card
            title={
              <Space>
                <span>ワークフロータスク</span>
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
                承認待ちのタスクや進行中のワークフローを管理します。
              </Paragraph>
              <Statistic
                title="保留中のタスク"
                value={pendingCount}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14', fontSize: '24px' }}
                style={{ marginBottom: '16px' }}
              />
              <Button type="primary" onClick={() => navigate('/workflow/dashboard')} block>
                ワークフローダッシュボード
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card
            title="キャビネット管理"
            bordered={false}
            extra={<FolderOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                キャビネット内の文書を閲覧・管理します。
              </Paragraph>
              <Button type="primary" onClick={() => navigate('/cabinet/browse')} block>
                キャビネットを表示
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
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

export default InternalDashboard;
