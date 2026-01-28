import React from 'react';
import { Card, Row, Col, Typography, Button, Space } from 'antd';
import { FolderOutlined, FileTextOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const { Title, Paragraph } = Typography;

const EndUserDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const handleOpenCabinet = () => {
    const userEmail = user?.email || 'default';
    navigate(`/cabinet/browse?folder=enduser/${userEmail}`);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>エンドユーザーダッシュボード</Title>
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
                あなた専用のキャビネット内の文書を閲覧・管理します。
              </Paragraph>
              <Button type="primary" onClick={handleOpenCabinet} block>
                キャビネットを開く
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="マイ申請"
            bordered={false}
            extra={<FileTextOutlined style={{ fontSize: 24 }} />}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Paragraph>
                あなたが提出した申請の状況を確認します。
              </Paragraph>
              <Button type="primary" disabled block>
                申請一覧を表示
              </Button>
              <Paragraph type="secondary" style={{ fontSize: 12, marginTop: 8 }}>
                これらの機能は後続のフェーズで実装されます
              </Paragraph>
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
                プロフィール情報やパスワードを変更します。
              </Paragraph>
              <Button type="primary" onClick={() => navigate('/profile/change/enduser')} block>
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

export default EndUserDashboard;
