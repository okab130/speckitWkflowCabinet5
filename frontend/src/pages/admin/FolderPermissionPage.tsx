/**
 * Folder Permission Page Component
 * Manage folder permissions with tree view and permission assignment
 */

import React, { useState } from 'react';
import {
  Card,
  Tree,
  Button,
  message,
  Row,
  Col,
  Spin,
  Empty,
  Modal,
  Table,
  Tag,
  Divider,
} from 'antd';
import {
  FolderOutlined,
  PlusOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { DataNode } from 'antd/es/tree';
import {
  FolderPermission,
  PermissionLevel,
  getPermissionLevelLabel,
  getEntityTypeLabel,
} from '../../types/permission';
import PermissionAssignmentModal from '../../components/PermissionAssignmentModal';
import { deletePermission } from '../../services/permissionService';

/**
 * Mock folder tree data
 */
const MOCK_FOLDER_TREE: DataNode[] = [
  {
    title: '承認書類',
    key: 'folder-1',
    icon: <FolderOutlined />,
    children: [
      {
        title: '2024年1月',
        key: 'folder-1-1',
        icon: <FolderOutlined />,
        children: [
          { title: '申請書', key: 'folder-1-1-1', isLeaf: true },
          { title: '決裁書', key: 'folder-1-1-2', isLeaf: true },
        ],
      },
      {
        title: '2024年2月',
        key: 'folder-1-2',
        icon: <FolderOutlined />,
      },
    ],
  },
  {
    title: '一般文書',
    key: 'folder-2',
    icon: <FolderOutlined />,
    children: [
      {
        title: '契約書',
        key: 'folder-2-1',
        icon: <FolderOutlined />,
      },
      {
        title: '報告書',
        key: 'folder-2-2',
        icon: <FolderOutlined />,
      },
    ],
  },
];

/**
 * Mock permissions
 */
const MOCK_PERMISSIONS: FolderPermission[] = [
  {
    id: 'perm-f1',
    folderId: 'folder-1',
    folderPath: '/承認書類',
    entityType: 'role' as any,
    entityId: 'role-1',
    entityName: '承認者',
    level: PermissionLevel.WRITE,
    inherited: false,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'perm-f2',
    folderId: 'folder-1',
    folderPath: '/承認書類',
    entityType: 'user' as any,
    entityId: 'user-1',
    entityName: 'ユーザー1',
    level: PermissionLevel.READ,
    inherited: false,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

/**
 * Folder Permission Page Component
 */
const FolderPermissionPage: React.FC = () => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('folder-1');
  const [selectedFolderPath, setSelectedFolderPath] = useState<string>('承認書類');
  const [folderPermissions, setFolderPermissions] = useState<FolderPermission[]>(MOCK_PERMISSIONS);
  const [loading, setLoading] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([
    'folder-1',
    'folder-2',
    'folder-1-1',
  ]);

  const permissionColumns: ColumnsType<FolderPermission> = [
    {
      title: 'エンティティ',
      dataIndex: 'entityName',
      key: 'entityName',
      width: 150,
    },
    {
      title: 'タイプ',
      dataIndex: 'entityType',
      key: 'entityType',
      width: 100,
      render: (type: string) => (
        <Tag color="blue">{getEntityTypeLabel(type as any)}</Tag>
      ),
    },
    {
      title: '権限レベル',
      dataIndex: 'level',
      key: 'level',
      width: 120,
      render: (level: PermissionLevel) => {
        const colors: Record<PermissionLevel, string> = {
          [PermissionLevel.READ]: 'green',
          [PermissionLevel.WRITE]: 'orange',
          [PermissionLevel.ADMIN]: 'red',
        };
        return (
          <Tag color={colors[level]}>
            {getPermissionLevelLabel(level)}
          </Tag>
        );
      },
    },
    {
      title: '継承',
      dataIndex: 'inherited',
      key: 'inherited',
      width: 100,
      render: (inherited: boolean, record) => (
        <Tag color={inherited ? 'cyan' : 'default'}>
          {inherited ? `${record.inheritedFrom}から継承` : '直接'}
        </Tag>
      ),
    },
    {
      title: 'アクション',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => handleDeletePermission(record.id)}
        />
      ),
    },
  ];

  const handleFolderSelect = (selectedKeys: React.Key[], info: any) => {
    if (selectedKeys.length > 0) {
      const folderId = selectedKeys[0] as string;
      setSelectedFolderId(folderId);
      const title = info.node.title || '未選択';
      setSelectedFolderPath(typeof title === 'string' ? title : 'フォルダ');
      loadFolderPermissions(folderId);
    }
  };

  const handleExpandFolder = (expandedKeysValue: React.Key[]) => {
    setExpandedKeys(expandedKeysValue);
  };

  const loadFolderPermissions = async (folderId: string) => {
    setLoading(true);
    try {
      // In production, call: const permissions = await getFolderPermissions(folderId);
      // For now, filter mock data
      const filtered = MOCK_PERMISSIONS.filter((p) => p.folderId === folderId);
      setFolderPermissions(filtered);
    } catch (error) {
      console.error('Error loading folder permissions:', error);
      message.error('権限情報の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePermission = (permissionId: string) => {
    Modal.confirm({
      title: '権限削除の確認',
      content: 'この権限を削除してもよろしいですか？',
      okText: '削除',
      cancelText: 'キャンセル',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deletePermission(permissionId, 'folder');
          setFolderPermissions(folderPermissions.filter((p) => p.id !== permissionId));
          message.success('権限を削除しました');
        } catch (error) {
          message.error('権限削除に失敗しました');
        }
      },
    });
  };

  const handlePermissionSuccess = () => {
    message.success('権限を割り当てました');
    loadFolderPermissions(selectedFolderId);
    setPermissionModalVisible(false);
  };

  return (
    <Card title="フォルダ権限管理">
      <Row gutter={24}>
        {/* Folder Tree */}
        <Col span={8}>
          <Card
            title="フォルダツリー"
            size="small"
            style={{ maxHeight: 600, overflowY: 'auto' }}
          >
            <Tree
              defaultExpandAll={false}
              expandedKeys={expandedKeys}
              onExpand={handleExpandFolder}
              onSelect={handleFolderSelect}
              treeData={MOCK_FOLDER_TREE}
              defaultSelectedKeys={['folder-1']}
            />
          </Card>
        </Col>

        {/* Permissions Panel */}
        <Col span={16}>
          <Spin spinning={loading}>
            <Card title={`フォルダ権限 - ${selectedFolderPath}`}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setPermissionModalVisible(true)}
                style={{ marginBottom: 16 }}
              >
                権限を追加
              </Button>

              {folderPermissions.length === 0 ? (
                <Empty description="権限がまだ割り当てられていません" />
              ) : (
                <>
                  <Divider>直接割り当てられた権限</Divider>
                  <Table<FolderPermission>
                    columns={permissionColumns}
                    dataSource={folderPermissions.filter((p) => !p.inherited)}
                    rowKey="id"
                    pagination={false}
                    size="small"
                  />

                  {folderPermissions.some((p) => p.inherited) && (
                    <>
                      <Divider>継承された権限</Divider>
                      <Table<FolderPermission>
                        columns={permissionColumns}
                        dataSource={folderPermissions.filter((p) => p.inherited)}
                        rowKey="id"
                        pagination={false}
                        size="small"
                      />
                    </>
                  )}
                </>
              )}
            </Card>
          </Spin>
        </Col>
      </Row>

      {/* Permission Assignment Modal */}
      {permissionModalVisible && (
        <PermissionAssignmentModal
          visible={permissionModalVisible}
          title={`フォルダ権限割り当て - ${selectedFolderPath}`}
          permissionType="folder"
          resourceId={selectedFolderId}
          existingPermissions={folderPermissions}
          onClose={() => setPermissionModalVisible(false)}
          onSuccess={handlePermissionSuccess}
        />
      )}
    </Card>
  );
};

export default FolderPermissionPage;
