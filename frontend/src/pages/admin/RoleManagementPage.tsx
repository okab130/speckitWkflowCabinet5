/**
 * Role Management Page Component
 * Admin page to manage roles, assign users to roles, and set screen permissions
 */

import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  message,
  Modal,
  Form,
  Input,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  Role,
  ScreenPermission,
  PermissionLevel,
  EntityType,
} from '../../types/permission';
import PermissionAssignmentModal from '../../components/PermissionAssignmentModal';

/**
 * Mock data for roles
 */
const MOCK_ROLES: Role[] = [
  {
    id: 'role-1',
    name: '承認者',
    description: '文書の承認を行うロール',
    userCount: 5,
    screenPermissions: [
      {
        id: 'perm-1',
        screenId: 'screen-workflow',
        screenName: 'ワークフロー管理',
        entityType: EntityType.ROLE,
        entityId: 'role-1',
        level: PermissionLevel.WRITE,
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
    ],
    folderPermissions: [],
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'role-2',
    name: 'ユーザー管理者',
    description: 'ユーザー関連の管理を行うロール',
    userCount: 3,
    screenPermissions: [
      {
        id: 'perm-2',
        screenId: 'screen-user-mgmt',
        screenName: 'ユーザー管理',
        entityType: EntityType.ROLE,
        entityId: 'role-2',
        level: PermissionLevel.ADMIN,
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
    ],
    folderPermissions: [],
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

/**
 * Role Management Page Component
 */
const RoleManagementPage: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  const roleColumns: ColumnsType<Role> = [
    {
      title: 'ロール名',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '説明',
      dataIndex: 'description',
      key: 'description',
      width: 250,
    },
    {
      title: 'ユーザー数',
      dataIndex: 'userCount',
      key: 'userCount',
      width: 100,
    },
    {
      title: 'スクリーン権限数',
      dataIndex: 'screenPermissions',
      key: 'screenPermissions',
      width: 150,
      render: (permissions: ScreenPermission[]) => (
        <Tag color="blue">{permissions.length}個</Tag>
      ),
    },
    {
      title: 'ステータス',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'アクティブ' : '無効'}
        </Tag>
      ),
    },
    {
      title: 'アクション',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditRole(record)}
          >
            編集
          </Button>
          <Button
            type="default"
            size="small"
            icon={<LockOutlined />}
            onClick={() => handleManagePermissions(record)}
          >
            権限
          </Button>
          <Button
            type="text"
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteRole(record.id)}
          />
        </Space>
      ),
    },
  ];

  const handleCreateRole = async (values: any) => {
    try {
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: values.name,
        description: values.description,
        userCount: 0,
        screenPermissions: [],
        folderPermissions: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setRoles([...roles, newRole]);
      message.success('ロールを作成しました');
      setCreateModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('ロール作成に失敗しました');
    }
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    editForm.setFieldsValue({
      name: role.name,
      description: role.description,
    });
    setEditModalVisible(true);
  };

  const handleUpdateRole = async (values: any) => {
    if (!selectedRole) return;

    try {
      const updatedRole = {
        ...selectedRole,
        name: values.name,
        description: values.description,
        updatedAt: new Date().toISOString(),
      };
      setRoles(roles.map((r) => (r.id === selectedRole.id ? updatedRole : r)));
      message.success('ロールを更新しました');
      setEditModalVisible(false);
      setSelectedRole(null);
      editForm.resetFields();
    } catch (error) {
      message.error('ロール更新に失敗しました');
    }
  };

  const handleDeleteRole = (roleId: string) => {
    Modal.confirm({
      title: 'ロール削除の確認',
      content: 'このロールを削除してもよろしいですか？',
      okText: '削除',
      cancelText: 'キャンセル',
      okButtonProps: { danger: true },
      onOk() {
        try {
          setRoles(roles.filter((r) => r.id !== roleId));
          message.success('ロールを削除しました');
        } catch (error) {
          message.error('ロール削除に失敗しました');
        }
      },
    });
  };

  const handleManagePermissions = (role: Role) => {
    setSelectedRole(role);
    setPermissionModalVisible(true);
  };

  const handlePermissionSuccess = () => {
    message.success('権限を更新しました');
    setPermissionModalVisible(false);
  };

  return (
    <div>
      <Card title="ロール管理">
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
          style={{ marginBottom: 16 }}
        >
          新規ロール作成
        </Button>

        <Table<Role>
          columns={roleColumns}
          dataSource={roles}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Create Role Modal */}
      <Modal
        title="新規ロール作成"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateRole}>
          <Form.Item
            label="ロール名"
            name="name"
            rules={[{ required: true, message: 'ロール名を入力してください' }]}
          >
            <Input placeholder="例: 承認者" />
          </Form.Item>

          <Form.Item label="説明" name="description">
            <Input.TextArea
              placeholder="このロールの説明を入力してください"
              rows={3}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              作成
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        title="ロール編集"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setSelectedRole(null);
          editForm.resetFields();
        }}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateRole}>
          <Form.Item
            label="ロール名"
            name="name"
            rules={[{ required: true, message: 'ロール名を入力してください' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="説明" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              更新
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Permission Assignment Modal */}
      {selectedRole && permissionModalVisible && (
        <PermissionAssignmentModal
          visible={permissionModalVisible}
          title={`スクリーン権限管理 - ${selectedRole.name}`}
          permissionType="screen"
          resourceId={selectedRole.id}
          existingPermissions={selectedRole.screenPermissions}
          onClose={() => setPermissionModalVisible(false)}
          onSuccess={handlePermissionSuccess}
        />
      )}
    </div>
  );
};

export default RoleManagementPage;
