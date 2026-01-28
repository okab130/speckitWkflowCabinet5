import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, message, Typography, Space, Alert, Empty } from 'antd';
import { ReloadOutlined, UploadOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FolderTreeView from '../../components/FolderTreeView';
import FileListTable from '../../components/FileListTable';
import FileVersionModal from '../../components/FileVersionModal';
import { CabinetFile } from '../../types/cabinet';
import { PermissionLevel } from '../../types/permission';
import cabinetService from '../../services/cabinetService';
import { triggerDownload } from '../../utils/fileValidation';
import { useAuthStore } from '../../stores/authStore';
import { useFolderPermission } from '../../components/withPermission';

const { Title } = Typography;

const FileBrowserPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [files, setFiles] = useState<CabinetFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [versionModalVisible, setVersionModalVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState<CabinetFile | null>(null);

  // Check folder read permission
  const canRead = useFolderPermission(selectedFolderId || undefined, PermissionLevel.READ);
  const canWrite = useFolderPermission(selectedFolderId || undefined, PermissionLevel.WRITE);

  // Get initial folder from query param
  useEffect(() => {
    const folderPath = searchParams.get('folder');
    if (folderPath) {
      // In real implementation, convert path to folder ID
      // For now, just set a default folder
      setSelectedFolderId('default');
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedFolderId) {
      loadFiles();
    }
  }, [selectedFolderId]);

  const loadFiles = async () => {
    if (!selectedFolderId) return;

    setLoading(true);
    try {
      const response = await cabinetService.getFolderFiles(selectedFolderId);
      setFiles(response.files);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'ファイル一覧の取得に失敗しました');
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFolderSelect = (folderId: string) => {
    setSelectedFolderId(folderId);
  };

  const handleDownload = async (file: CabinetFile) => {
    try {
      const blob = await cabinetService.downloadFile(file.id);
      triggerDownload(blob, file.filename);
      message.success('ダウンロードを開始しました');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'ダウンロードに失敗しました');
      console.error('Failed to download file:', error);
    }
  };

  const handleViewVersions = (file: CabinetFile) => {
    setSelectedFile(file);
    setVersionModalVisible(true);
  };

  const handleRefresh = () => {
    loadFiles();
  };

  const isInternalUser = user?.userType === 'internal';

  // If no folder is selected, show message
  if (!selectedFolderId) {
    return (
      <div style={{ padding: 24 }}>
        <Card>
          <Title level={2}>キャビネット</Title>
          <Empty
            description="フォルダを選択してください"
            style={{ marginTop: 48, marginBottom: 48 }}
          >
            <Button type="primary" onClick={() => setSelectedFolderId('default')}>
              デフォルトフォルダを開く
            </Button>
          </Empty>
        </Card>
      </div>
    );
  }

  // If user doesn't have read permission
  if (!canRead) {
    return (
      <div style={{ padding: 24 }}>
        <Card>
          <Title level={2}>キャビネット</Title>
          <Alert
            message="アクセス権限がありません"
            description="このフォルダにアクセスする権限がありません。"
            type="error"
            showIcon
            icon={<LockOutlined />}
            style={{ marginTop: 16 }}
          />
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={2} style={{ margin: 0 }}>キャビネット</Title>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              disabled={!selectedFolderId}
            >
              更新
            </Button>
            {isInternalUser && canWrite && (
              <Button
                type="primary"
                icon={<UploadOutlined />}
                onClick={() => navigate('/cabinet/upload')}
              >
                ファイルアップロード
              </Button>
            )}
          </Space>
        </div>

        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Card title="フォルダー" size="small" style={{ height: 'calc(100vh - 280px)' }}>
              <FolderTreeView
                onSelect={handleFolderSelect}
                defaultSelectedKey={selectedFolderId || undefined}
              />
            </Card>
          </Col>

          <Col xs={24} md={18}>
            <Card
              title={selectedFolderId ? 'ファイル一覧' : 'フォルダーを選択してください'}
              size="small"
              style={{ height: 'calc(100vh - 280px)', overflow: 'auto' }}
            >
              {selectedFolderId ? (
                <FileListTable
                  files={files}
                  loading={loading}
                  onDownload={handleDownload}
                  onViewVersions={handleViewVersions}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  左側のフォルダーツリーからフォルダーを選択してください
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </Card>

      {selectedFile && (
        <FileVersionModal
          visible={versionModalVisible}
          onClose={() => setVersionModalVisible(false)}
          fileId={selectedFile.id}
          filename={selectedFile.filename}
        />
      )}
    </div>
  );
};

export default FileBrowserPage;
