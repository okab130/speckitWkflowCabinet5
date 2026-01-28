/**
 * Admin Dashboard Page Component
 * Main admin dashboard with links to various admin features
 */

import React from 'react';
import { Card, Row, Col, Button, Statistic } from 'antd';
import {
  UserOutlined,
  FolderOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

/**
 * Admin Dashboard Component
 */
const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>管理ダッシュボード</h1>

      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="登録申請待ち"
              value={5}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="アクティブユーザー"
              value={127}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="管理ロール"
              value={8}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="フォルダ"
              value={24}
              prefix={<FolderOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Admin Features */}
      <Row gutter={16}>
        {/* User Registration */}
        <Col xs={24} md={12}>
          <Card
            title="ユーザー登録申請"
            bordered={true}
            style={{ marginBottom: 16 }}
          >
            <p>ユーザー登録申請を確認・承認します</p>
            <Button
              type="primary"
              onClick={() => navigate('/admin/registrations')}
            >
              申請一覧を表示
            </Button>
          </Card>
        </Col>

        {/* Role Management */}
        <Col xs={24} md={12}>
          <Card
            title="ロール管理"
            bordered={true}
            style={{ marginBottom: 16 }}
          >
            <p>ロールを作成・編集し、スクリーン権限を管理します</p>
            <Button
              type="primary"
              onClick={() => navigate('/admin/roles')}
            >
              ロール管理を開く
            </Button>
          </Card>
        </Col>

        {/* Folder Permissions */}
        <Col xs={24} md={12}>
          <Card
            title="フォルダ権限管理"
            bordered={true}
            style={{ marginBottom: 16 }}
          >
            <p>フォルダのアクセス権限を設定します</p>
            <Button
              type="primary"
              onClick={() => navigate('/admin/folder-permissions')}
            >
              フォルダ権限を管理
            </Button>
          </Card>
        </Col>

        {/* Screen Permissions */}
        <Col xs={24} md={12}>
          <Card
            title="スクリーン権限管理"
            bordered={true}
            style={{ marginBottom: 16 }}
          >
            <p>各スクリーンのアクセス権限を設定します</p>
            <Button
              type="primary"
              onClick={() => navigate('/admin/screen-permissions')}
            >
              スクリーン権限を管理
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboardPage;
