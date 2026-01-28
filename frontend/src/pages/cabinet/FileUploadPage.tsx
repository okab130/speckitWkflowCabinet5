import React, { useState } from 'react';
import { Card, Form, Upload, Select, DatePicker, Checkbox, Button, message, Progress, Typography, Space } from 'antd';
import { InboxOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { UploadFile, UploadProps } from 'antd';
import cabinetService from '../../services/cabinetService';
import { FolderType } from '../../types/cabinet';
import { validateFileSize } from '../../utils/fileValidation';

const { Title, Paragraph } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const FileUploadPage: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [folderType, setFolderType] = useState<FolderType | null>(null);

  const handleFolderTypeChange = (value: FolderType) => {
    setFolderType(value);
    // Reset dependent fields
    form.setFieldsValue({
      partnerId: undefined,
      userId: undefined,
    });
  };

  const handleUpload = async (values: any) => {
    if (fileList.length === 0) {
      message.error('ファイルを選択してください');
      return;
    }

    const file = fileList[0].originFileObj;
    if (!file) {
      message.error('ファイルが見つかりません');
      return;
    }

    // Validate file size
    const sizeError = validateFileSize(file);
    if (sizeError) {
      message.error(sizeError);
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folderType', values.folderType);
      
      if (values.partnerId) {
        formData.append('partnerId', values.partnerId);
      }
      
      if (values.userId) {
        formData.append('userId', values.userId);
      }
      
      if (values.encryptionEnabled) {
        formData.append('encryptionEnabled', 'true');
      }
      
      if (values.publicPeriod && values.publicPeriod.length === 2) {
        formData.append('publicStartDate', values.publicPeriod[0].toISOString());
        formData.append('publicEndDate', values.publicPeriod[1].toISOString());
      }

      // Simulate progress (in real implementation, use axios progress callback)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await cabinetService.uploadFile(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      message.success(response.message || 'ファイルのアップロードに成功しました');
      
      // Reset form
      form.resetFields();
      setFileList([]);
      setFolderType(null);
      
      // Navigate to browse page
      setTimeout(() => {
        navigate('/cabinet/browse');
      }, 1000);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'ファイルのアップロードに失敗しました');
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const sizeError = validateFileSize(file);
      if (sizeError) {
        message.error(sizeError);
        return Upload.LIST_IGNORE;
      }
      setFileList([file as any]);
      return false;
    },
    onRemove: () => {
      setFileList([]);
    },
    fileList,
    maxCount: 1,
  };

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Title level={2}>ファイルアップロード</Title>
        <Paragraph>
          キャビネットに新しいファイルをアップロードします。最大ファイルサイズは50MBです。
        </Paragraph>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpload}
          style={{ maxWidth: 800, marginTop: 24 }}
        >
          <Form.Item
            name="file"
            label="ファイル"
            rules={[{ required: true, message: 'ファイルを選択してください' }]}
          >
            <Upload.Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">クリックまたはドラッグしてファイルをアップロード</p>
              <p className="ant-upload-hint">
                最大50MBまでのファイルをアップロードできます
              </p>
            </Upload.Dragger>
          </Form.Item>

          <Form.Item
            name="folderType"
            label="フォルダータイプ"
            rules={[{ required: true, message: 'フォルダータイプを選択してください' }]}
          >
            <Select
              placeholder="フォルダータイプを選択"
              onChange={handleFolderTypeChange}
            >
              <Option value={FolderType.PARTNER}>パートナー</Option>
              <Option value={FolderType.ENDUSER}>エンドユーザー</Option>
              <Option value={FolderType.PUBLIC}>公開</Option>
              <Option value={FolderType.CUSTOM}>カスタム</Option>
            </Select>
          </Form.Item>

          {folderType === FolderType.PARTNER && (
            <Form.Item
              name="partnerId"
              label="パートナーID"
              rules={[{ required: true, message: 'パートナーIDを入力してください' }]}
            >
              <Select placeholder="パートナーを選択">
                {/* In real implementation, fetch partners from API */}
                <Option value="partner1">パートナー1</Option>
                <Option value="partner2">パートナー2</Option>
              </Select>
            </Form.Item>
          )}

          {folderType === FolderType.ENDUSER && (
            <Form.Item
              name="userId"
              label="ユーザーメール"
              rules={[
                { required: true, message: 'ユーザーメールを入力してください' },
                { type: 'email', message: '有効なメールアドレスを入力してください' },
              ]}
            >
              <Select
                placeholder="エンドユーザーを選択"
                showSearch
                optionFilterProp="children"
              >
                {/* In real implementation, fetch users from API */}
                <Option value="user1@example.com">user1@example.com</Option>
                <Option value="user2@example.com">user2@example.com</Option>
              </Select>
            </Form.Item>
          )}

          {folderType === FolderType.PUBLIC && (
            <Form.Item
              name="publicPeriod"
              label="公開期間（オプション）"
            >
              <RangePicker
                style={{ width: '100%' }}
                showTime
                format="YYYY/MM/DD HH:mm"
                placeholder={['開始日時', '終了日時']}
              />
            </Form.Item>
          )}

          <Form.Item name="encryptionEnabled" valuePropName="checked">
            <Checkbox>ファイルを暗号化する</Checkbox>
          </Form.Item>

          {uploading && uploadProgress > 0 && (
            <Form.Item>
              <Progress percent={uploadProgress} status={uploadProgress === 100 ? 'success' : 'active'} />
            </Form.Item>
          )}

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<UploadOutlined />}
                loading={uploading}
                disabled={fileList.length === 0}
              >
                アップロード
              </Button>
              <Button onClick={() => navigate('/cabinet/browse')}>
                キャンセル
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default FileUploadPage;
