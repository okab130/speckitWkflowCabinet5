/**
 * Permission Assignment Modal Component
 * Modal for assigning permissions to users, roles, partners, or user types
 */

import React, { useState } from 'react';
import {
  Modal,
  Form,
  Select,
  Button,
  message,
  Space,
  Divider,
  Row,
  Col,
  Card,
  Tag,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import {
  EntityType,
  PermissionLevel,
  getPermissionLevelLabel,
  getEntityTypeLabel,
  ScreenPermission,
  FolderPermission,
} from '../types/permission';
import {
  assignScreenPermission,
  assignFolderPermission,
  deletePermission,
} from '../services/permissionService';

interface PermissionAssignmentModalProps {
  visible: boolean;
  title: string;
  permissionType: 'screen' | 'folder';
  resourceId: string;
  existingPermissions?: (ScreenPermission | FolderPermission)[];
  onClose: () => void;
  onSuccess: () => void;
}

interface EntityOption {
  label: string;
  value: string;
  type: EntityType;
}

/**
 * Permission Assignment Modal Component
 */
const PermissionAssignmentModal: React.FC<PermissionAssignmentModalProps> = ({
  visible,
  title,
  permissionType,
  resourceId,
  existingPermissions = [],
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [entityOptions] = useState<EntityOption[]>([
    // Mock data - in production, fetch from API
    { label: 'User 1', value: 'user-1', type: EntityType.USER },
    { label: 'User 2', value: 'user-2', type: EntityType.USER },
    { label: 'Role 1', value: 'role-1', type: EntityType.ROLE },
    { label: 'Role 2', value: 'role-2', type: EntityType.ROLE },
    { label: 'Partner 1', value: 'partner-1', type: EntityType.PARTNER },
    { label: 'Partner 2', value: 'partner-2', type: EntityType.PARTNER },
    { label: 'Admin', value: 'admin', type: EntityType.USER_TYPE },
    { label: 'Partner', value: 'partner', type: EntityType.USER_TYPE },
    { label: 'EndUser', value: 'enduser', type: EntityType.USER_TYPE },
  ]);

  const handleAssignPermission = async (values: any) => {
    setLoading(true);
    try {
      const { entity, level } = values;
      const [entityType, entityId] = entity.split(':');

      if (permissionType === 'screen') {
        await assignScreenPermission(
          resourceId,
          entityType as EntityType,
          entityId,
          level as PermissionLevel
        );
      } else {
        await assignFolderPermission(
          resourceId,
          entityType as EntityType,
          entityId,
          level as PermissionLevel
        );
      }

      message.success('権限を割り当てました');
      form.resetFields();
      onSuccess();
    } catch (error) {
      console.error('Error assigning permission:', error);
      message.error('権限の割り当てに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePermission = async (permissionId: string) => {
    try {
      await deletePermission(permissionId, permissionType);
      message.success('権限を削除しました');
      onSuccess();
    } catch (error) {
      console.error('Error deleting permission:', error);
      message.error('権限の削除に失敗しました');
    }
  };

  const getEntityTypeColor = (type: EntityType) => {
    const colors: Record<EntityType, string> = {
      [EntityType.USER]: 'blue',
      [EntityType.ROLE]: 'purple',
      [EntityType.PARTNER]: 'orange',
      [EntityType.USER_TYPE]: 'green',
    };
    return colors[type];
  };

  const getPermissionLevelColor = (level: PermissionLevel) => {
    const colors: Record<PermissionLevel, string> = {
      [PermissionLevel.READ]: 'green',
      [PermissionLevel.WRITE]: 'orange',
      [PermissionLevel.ADMIN]: 'red',
    };
    return colors[level];
  };

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={onClose}
      width={700}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleAssignPermission}
      >
        <Form.Item
          label="エンティティ"
          name="entity"
          rules={[{ required: true, message: 'エンティティを選択してください' }]}
        >
          <Select
            placeholder="ユーザー、ロール、またはパートナーを選択"
            optionLabelProp="label"
          >
            {entityOptions.map((option) => (
              <Select.Option
                key={`${option.type}:${option.value}`}
                value={`${option.type}:${option.value}`}
                label={
                  <span>
                    <Tag color={getEntityTypeColor(option.type)}>
                      {getEntityTypeLabel(option.type)}
                    </Tag>
                    {option.label}
                  </span>
                }
              >
                <span>
                  <Tag color={getEntityTypeColor(option.type)}>
                    {getEntityTypeLabel(option.type)}
                  </Tag>
                  {option.label}
                </span>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="権限レベル"
          name="level"
          rules={[{ required: true, message: '権限レベルを選択してください' }]}
        >
          <Select placeholder="権限レベルを選択">
            <Select.Option value={PermissionLevel.READ}>
              <Tag color={getPermissionLevelColor(PermissionLevel.READ)}>
                {getPermissionLevelLabel(PermissionLevel.READ)}
              </Tag>
            </Select.Option>
            <Select.Option value={PermissionLevel.WRITE}>
              <Tag color={getPermissionLevelColor(PermissionLevel.WRITE)}>
                {getPermissionLevelLabel(PermissionLevel.WRITE)}
              </Tag>
            </Select.Option>
            <Select.Option value={PermissionLevel.ADMIN}>
              <Tag color={getPermissionLevelColor(PermissionLevel.ADMIN)}>
                {getPermissionLevelLabel(PermissionLevel.ADMIN)}
              </Tag>
            </Select.Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            権限を割り当てる
          </Button>
        </Form.Item>
      </Form>

      {existingPermissions.length > 0 && (
        <>
          <Divider>既存の権限</Divider>
          <Space direction="vertical" style={{ width: '100%' }}>
            {existingPermissions.map((perm) => (
              <Card key={perm.id} size="small">
                <Row justify="space-between" align="middle">
                  <Col>
                    <Space>
                      <Tag color={getEntityTypeColor(perm.entityType)}>
                        {getEntityTypeLabel(perm.entityType)}
                      </Tag>
                      <span>{perm.entityName || perm.entityId}</span>
                      <Tag color={getPermissionLevelColor(perm.level)}>
                        {getPermissionLevelLabel(perm.level)}
                      </Tag>
                      {('inherited' in perm && perm.inherited) && (
                        <Tag color="cyan">継承</Tag>
                      )}
                    </Space>
                  </Col>
                  <Col>
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeletePermission(perm.id)}
                    />
                  </Col>
                </Row>
              </Card>
            ))}
          </Space>
        </>
      )}
    </Modal>
  );
};

export default PermissionAssignmentModal;
