import React from 'react';
import { Table, Button, Space, Tag } from 'antd';
import { DownloadOutlined, HistoryOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { CabinetFile } from '../types/cabinet';
import { formatFileSize } from '../utils/fileValidation';

interface FileListTableProps {
  files: CabinetFile[];
  loading?: boolean;
  onDownload: (file: CabinetFile) => void;
  onViewVersions: (file: CabinetFile) => void;
}

const FileListTable: React.FC<FileListTableProps> = ({
  files,
  loading = false,
  onDownload,
  onViewVersions,
}) => {
  const columns: ColumnsType<CabinetFile> = [
    {
      title: 'ファイル名',
      dataIndex: 'filename',
      key: 'filename',
      ellipsis: true,
      render: (filename: string, record: CabinetFile) => (
        <Space>
          <span>{filename}</span>
          {record.encryptionEnabled && (
            <Tag color="green" style={{ fontSize: 10 }}>
              暗号化
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'バージョン',
      dataIndex: 'currentVersion',
      key: 'currentVersion',
      width: 100,
      align: 'center',
      render: (version: number) => `v${version}`,
    },
    {
      title: 'サイズ',
      dataIndex: 'sizeBytes',
      key: 'sizeBytes',
      width: 120,
      render: (bytes: number) => formatFileSize(bytes),
    },
    {
      title: '形式',
      dataIndex: 'extension',
      key: 'extension',
      width: 100,
      render: (ext: string) => ext.toUpperCase(),
    },
    {
      title: 'アップロード日時',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('ja-JP'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_: any, record: CabinetFile) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => onDownload(record)}
          >
            ダウンロード
          </Button>
          <Button
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => onViewVersions(record)}
          >
            履歴
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={files}
      rowKey="id"
      loading={loading}
      pagination={{
        pageSize: 50,
        showSizeChanger: false,
        showTotal: (total) => `全${total}件`,
      }}
      scroll={{ x: 1000 }}
    />
  );
};

export default FileListTable;
