import React, { useState, useEffect } from 'react';
import { Modal, Table, Button, message } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { FileVersion } from '../types/cabinet';
import cabinetService from '../services/cabinetService';
import { formatFileSize, triggerDownload } from '../utils/fileValidation';

interface FileVersionModalProps {
  visible: boolean;
  onClose: () => void;
  fileId: string;
  filename: string;
}

const FileVersionModal: React.FC<FileVersionModalProps> = ({
  visible,
  onClose,
  fileId,
  filename,
}) => {
  const [versions, setVersions] = useState<FileVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    if (visible && fileId) {
      loadVersions();
    }
  }, [visible, fileId]);

  const loadVersions = async () => {
    setLoading(true);
    try {
      const response = await cabinetService.getFileVersions(fileId);
      setVersions(response.versions);
    } catch (error) {
      message.error('バージョン履歴の取得に失敗しました');
      console.error('Failed to load versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (version: FileVersion) => {
    setDownloading(version.id);
    try {
      const blob = await cabinetService.downloadFile(fileId, version.version);
      const downloadFilename = `${filename.replace(/\.[^/.]+$/, '')}_v${version.version}${filename.match(/\.[^/.]+$/)?.[0] || ''}`;
      triggerDownload(blob, downloadFilename);
      message.success('ダウンロードを開始しました');
    } catch (error) {
      message.error('ダウンロードに失敗しました');
      console.error('Failed to download file:', error);
    } finally {
      setDownloading(null);
    }
  };

  const columns: ColumnsType<FileVersion> = [
    {
      title: 'バージョン',
      dataIndex: 'version',
      key: 'version',
      width: 100,
      render: (version: number) => `v${version}`,
    },
    {
      title: 'アップロード日時',
      dataIndex: 'uploadedAt',
      key: 'uploadedAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('ja-JP'),
    },
    {
      title: 'アップロード者',
      dataIndex: 'uploadedBy',
      key: 'uploadedBy',
    },
    {
      title: 'サイズ',
      dataIndex: 'sizeBytes',
      key: 'sizeBytes',
      width: 120,
      render: (bytes: number) => formatFileSize(bytes),
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: any, record: FileVersion) => (
        <Button
          type="primary"
          size="small"
          icon={<DownloadOutlined />}
          loading={downloading === record.id}
          onClick={() => handleDownload(record)}
        >
          ダウンロード
        </Button>
      ),
    },
  ];

  return (
    <Modal
      title={`バージョン履歴: ${filename}`}
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          閉じる
        </Button>,
      ]}
      width={800}
    >
      <Table
        columns={columns}
        dataSource={versions}
        rowKey="id"
        loading={loading}
        pagination={false}
        size="small"
      />
    </Modal>
  );
};

export default FileVersionModal;
