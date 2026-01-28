import React from 'react';
import { Table, Button, Tag, Space } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { WorkflowApplication, ApplicationStatus, ApplicationType } from '../types/workflow';

interface ApplicationListTableProps {
  applications: WorkflowApplication[];
  onViewDetail: (applicationId: string) => void;
  loading?: boolean;
}

const ApplicationListTable: React.FC<ApplicationListTableProps> = ({
  applications,
  onViewDetail,
  loading = false,
}) => {
  const getStatusTag = (status: ApplicationStatus) => {
    const statusMap: Record<ApplicationStatus, { color: string; text: string }> = {
      [ApplicationStatus.SUBMITTED]: { color: 'blue', text: '提出済' },
      [ApplicationStatus.RECEPTION_DONE]: { color: 'cyan', text: '受付完了' },
      [ApplicationStatus.APPROVED]: { color: 'green', text: '承認済' },
      [ApplicationStatus.WORK_STARTED]: { color: 'purple', text: '作業開始' },
      [ApplicationStatus.COMPLETED]: { color: 'success', text: '完了' },
      [ApplicationStatus.REJECTED]: { color: 'red', text: '却下' },
      [ApplicationStatus.CANCELLED]: { color: 'default', text: 'キャンセル' },
    };

    const { color, text } = statusMap[status] || { color: 'default', text: status };
    return <Tag color={color}>{text}</Tag>;
  };

  const getTypeTag = (type: ApplicationType) => {
    return type === ApplicationType.WORK ? (
      <Tag color="blue">作業申請</Tag>
    ) : (
      <Tag color="orange">工事申請</Tag>
    );
  };

  const columns: ColumnsType<WorkflowApplication> = [
    {
      title: '申請日',
      dataIndex: 'application_date',
      key: 'application_date',
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString('ja-JP'),
      sorter: (a, b) =>
        new Date(a.application_date).getTime() - new Date(b.application_date).getTime(),
    },
    {
      title: '申請者',
      key: 'applicant',
      width: 150,
      render: (_, record) => (
        <div>
          <div>{record.application_data.applicant_name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.application_data.applicant_company}
          </div>
        </div>
      ),
    },
    {
      title: '種別',
      dataIndex: 'application_type',
      key: 'application_type',
      width: 120,
      render: (type: ApplicationType) => getTypeTag(type),
      filters: [
        { text: '作業申請', value: ApplicationType.WORK },
        { text: '工事申請', value: ApplicationType.CONSTRUCTION },
      ],
      onFilter: (value, record) => record.application_type === value,
    },
    {
      title: 'ステータス',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: ApplicationStatus) => getStatusTag(status),
      filters: [
        { text: '提出済', value: ApplicationStatus.SUBMITTED },
        { text: '受付完了', value: ApplicationStatus.RECEPTION_DONE },
        { text: '承認済', value: ApplicationStatus.APPROVED },
        { text: '作業開始', value: ApplicationStatus.WORK_STARTED },
        { text: '完了', value: ApplicationStatus.COMPLETED },
        { text: '却下', value: ApplicationStatus.REJECTED },
        { text: 'キャンセル', value: ApplicationStatus.CANCELLED },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '現在のノード',
      dataIndex: 'current_node',
      key: 'current_node',
      width: 150,
    },
    {
      title: '作業内容',
      key: 'work_content',
      width: 200,
      ellipsis: true,
      render: (_, record) => record.application_data.work_content,
    },
    {
      title: 'アクション',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => onViewDetail(record.id)}
          >
            詳細
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={applications}
      rowKey="id"
      loading={loading}
      pagination={false}
      scroll={{ x: 1000 }}
    />
  );
};

export default ApplicationListTable;
