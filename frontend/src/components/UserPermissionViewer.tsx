/**
 * User Permission Viewer Component
 * Displays all permissions for a user including direct, role-based, and inherited permissions
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tabs,
  Empty,
  Spin,
  Tag,
  Row,
  Col,
  Alert,
  message,
} from 'antd';
import { UnorderedListOutlined, SecurityScanOutlined } from '@ant-design/icons';
import {
  UserPermissions,
  getPermissionLevelLabel,
  getEntityTypeLabel,
  PermissionLevel,
} from '../types/permission';
import { getUserPermissions } from '../services/permissionService';

interface UserPermissionViewerProps {
  userId: string;
  userName?: string;
}

/**
 * User Permission Viewer Component
 */
const UserPermissionViewer: React.FC<UserPermissionViewerProps> = ({
  userId,
  userName,
}) => {
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPermissions = async () => {
      setLoading(true);
      try {
        const data = await getUserPermissions(userId);
        setPermissions(data);
      } catch (error) {
        console.error('Error fetching user permissions:', error);
        message.error('権限情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchPermissions();
    }
  }, [userId]);

  const getPermissionLevelColor = (level: PermissionLevel) => {
    const colors: Record<PermissionLevel, string> = {
      [PermissionLevel.READ]: 'green',
      [PermissionLevel.WRITE]: 'orange',
      [PermissionLevel.ADMIN]: 'red',
    };
    return colors[level];
  };

  const screenPermissionColumns = [
    {
      title: 'スクリーン名',
      dataIndex: 'screenName',
      key: 'screenName',
    },
    {
      title: 'エンティティタイプ',
      dataIndex: 'entityType',
      key: 'entityType',
      render: (type: string) => (
        <Tag color="blue">{getEntityTypeLabel(type as any)}</Tag>
      ),
    },
    {
      title: 'エンティティ名',
      dataIndex: 'entityName',
      key: 'entityName',
    },
    {
      title: '権限レベル',
      dataIndex: 'level',
      key: 'level',
      render: (level: PermissionLevel) => (
        <Tag color={getPermissionLevelColor(level)}>
          {getPermissionLevelLabel(level)}
        </Tag>
      ),
    },
  ];

  const folderPermissionColumns = [
    {
      title: 'フォルダパス',
      dataIndex: 'folderPath',
      key: 'folderPath',
    },
    {
      title: 'エンティティタイプ',
      dataIndex: 'entityType',
      key: 'entityType',
      render: (type: string) => (
        <Tag color="blue">{getEntityTypeLabel(type as any)}</Tag>
      ),
    },
    {
      title: 'エンティティ名',
      dataIndex: 'entityName',
      key: 'entityName',
    },
    {
      title: '権限レベル',
      dataIndex: 'level',
      key: 'level',
      render: (level: PermissionLevel) => (
        <Tag color={getPermissionLevelColor(level)}>
          {getPermissionLevelLabel(level)}
        </Tag>
      ),
    },
    {
      title: '継承',
      dataIndex: 'inherited',
      key: 'inherited',
      render: (inherited: boolean) => (
        <Tag color={inherited ? 'cyan' : 'default'}>
          {inherited ? '継承' : '直接'}
        </Tag>
      ),
    },
  ];

  if (loading) {
    return <Spin />;
  }

  if (!permissions) {
    return <Empty description="権限情報が見つかりません" />;
  }

  const renderScreenPermissionsTab = () => {
    if (!permissions.effectivePermissions || permissions.effectivePermissions.length === 0) {
      return <Empty description="スクリーン権限はありません" />;
    }

    return (
      <div>
        {permissions.directPermissions && permissions.directPermissions.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h4>直接割り当てられた権限</h4>
            <Table
              dataSource={permissions.directPermissions}
              columns={screenPermissionColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="small"
            />
          </div>
        )}

        {permissions.rolePermissions && permissions.rolePermissions.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h4>ロールから継承された権限</h4>
            <Table
              dataSource={permissions.rolePermissions}
              columns={screenPermissionColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="small"
            />
          </div>
        )}

        {permissions.effectivePermissions.length > 0 && (
          <div>
            <Alert
              message="有効な権限"
              description="以下は、直接割り当てと継承権限を考慮した最終的な権限です。"
              type="info"
              style={{ marginBottom: 16 }}
            />
            <Table
              dataSource={permissions.effectivePermissions}
              columns={screenPermissionColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="small"
            />
          </div>
        )}
      </div>
    );
  };

  const renderFolderPermissionsTab = () => {
    if (!permissions.folderPermissions || permissions.folderPermissions.length === 0) {
      return <Empty description="フォルダ権限はありません" />;
    }

    return (
      <Table
        dataSource={permissions.folderPermissions}
        columns={folderPermissionColumns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        size="small"
      />
    );
  };

  return (
    <Card title={`ユーザー権限 - ${userName || userId}`}>
      <Tabs
        items={[
          {
            key: 'screens',
            label: (
              <span>
                <SecurityScanOutlined /> スクリーン権限
              </span>
            ),
            children: renderScreenPermissionsTab(),
          },
          {
            key: 'folders',
            label: (
              <span>
                <UnorderedListOutlined /> フォルダ権限
              </span>
            ),
            children: renderFolderPermissionsTab(),
          },
        ]}
      />

      {permissions.effectivePermissions && permissions.effectivePermissions.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Card size="small">
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold' }}>
                    {permissions.directPermissions?.length || 0}
                  </div>
                  <div>直接権限</div>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small">
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold' }}>
                    {permissions.rolePermissions?.length || 0}
                  </div>
                  <div>継承権限</div>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small">
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold' }}>
                    {permissions.effectivePermissions?.length || 0}
                  </div>
                  <div>有効権限</div>
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      )}
    </Card>
  );
};

export default UserPermissionViewer;
