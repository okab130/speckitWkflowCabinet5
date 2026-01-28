import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Space,
  Spin,
  message,
  Button,
  Descriptions,
  Tag,
  Divider,
  List,
  Empty,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { getApplicationById } from '../../services/workflowService';
import { WorkflowApplication, ApplicationStatus, ApplicationType } from '../../types/workflow';
import ApplicationHistoryTimeline from '../../components/ApplicationHistoryTimeline';
import ApprovalActionModal from '../../components/ApprovalActionModal';

const { Title, Text } = Typography;

const ApplicationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState<WorkflowApplication | null>(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'complete' | 'cancel'>(
    'approve'
  );

  const fetchApplication = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await getApplicationById(id);
      setApplication(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '申請の取得に失敗しました');
      navigate('/workflow/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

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

  const handleAction = (type: 'approve' | 'reject' | 'complete' | 'cancel') => {
    setActionType(type);
    setActionModalVisible(true);
  };

  const handleActionComplete = () => {
    setActionModalVisible(false);
    fetchApplication();
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!application) {
    return (
      <div style={{ padding: '24px' }}>
        <Empty description="申請が見つかりません" />
      </div>
    );
  }

  const appData = application.application_data;

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/workflow/dashboard')}
            style={{ marginBottom: '16px' }}
          >
            一覧に戻る
          </Button>
          <Title level={2}>申請詳細</Title>
        </div>

        {/* Basic Information */}
        <Card
          title="基本情報"
          extra={
            <Space>
              {getTypeTag(application.application_type)}
              {getStatusTag(application.status)}
            </Space>
          }
        >
          <Descriptions column={{ xs: 1, sm: 2, md: 3 }} bordered>
            <Descriptions.Item label="申請ID">{application.id}</Descriptions.Item>
            <Descriptions.Item label="申請日">
              {new Date(application.application_date).toLocaleDateString('ja-JP')}
            </Descriptions.Item>
            <Descriptions.Item label="現在のノード">{application.current_node}</Descriptions.Item>
            <Descriptions.Item label="申請会社">{appData.applicant_company}</Descriptions.Item>
            <Descriptions.Item label="申請者">{appData.applicant_name}</Descriptions.Item>
            <Descriptions.Item label="電話番号">{appData.phone_number}</Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Application Data */}
        <Card title="申請内容">
          <Descriptions column={{ xs: 1, sm: 2 }} bordered>
            {application.application_type === ApplicationType.WORK && (
              <>
                <Descriptions.Item label="作業種別">{appData.work_type}</Descriptions.Item>
                <Descriptions.Item label="工事番号・案件番号">
                  {appData.project_number || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="作業名">{appData.work_name}</Descriptions.Item>
                <Descriptions.Item label="作業対象">{appData.work_target}</Descriptions.Item>
                <Descriptions.Item label="作業場所">{appData.work_location}</Descriptions.Item>
                <Descriptions.Item label="作業者">{appData.workers}</Descriptions.Item>
                <Descriptions.Item label="作業予定開始">
                  {new Date(appData.work_schedule_start).toLocaleString('ja-JP')}
                </Descriptions.Item>
                <Descriptions.Item label="作業予定終了">
                  {new Date(appData.work_schedule_end).toLocaleString('ja-JP')}
                </Descriptions.Item>
              </>
            )}
            {application.application_type === ApplicationType.CONSTRUCTION && (
              <>
                <Descriptions.Item label="工事番号">{appData.project_number}</Descriptions.Item>
                <Descriptions.Item label="工事期間">
                  {new Date(appData.work_schedule_start).toLocaleDateString('ja-JP')} -{' '}
                  {new Date(appData.work_schedule_end).toLocaleDateString('ja-JP')}
                </Descriptions.Item>
              </>
            )}
            <Descriptions.Item label="作業責任者">{appData.work_supervisor}</Descriptions.Item>
            <Descriptions.Item label="担当部署">{appData.department || '-'}</Descriptions.Item>
            <Descriptions.Item label="担当者">{appData.contact_person}</Descriptions.Item>
            <Descriptions.Item label="担当者連絡先">{appData.contact_phone}</Descriptions.Item>
            <Descriptions.Item label="作業内容" span={2}>
              <Text style={{ whiteSpace: 'pre-wrap' }}>{appData.work_content}</Text>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Attachments */}
        {application.attachments && application.attachments.length > 0 && (
          <Card title="添付ファイル">
            <List
              dataSource={application.attachments}
              renderItem={(file: any) => (
                <List.Item
                  actions={[
                    <Button
                      type="link"
                      icon={<DownloadOutlined />}
                      onClick={() => {
                        // Download file
                        window.open(`/api/cabinet/files/${file.id}/download`, '_blank');
                      }}
                    >
                      ダウンロード
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    title={file.filename}
                    description={`サイズ: ${(file.size / 1024).toFixed(2)} KB`}
                  />
                </List.Item>
              )}
            />
          </Card>
        )}

        {/* Workflow History */}
        <Card title="承認履歴">
          {application.history && application.history.length > 0 ? (
            <ApplicationHistoryTimeline history={application.history} />
          ) : (
            <Empty description="履歴がありません" />
          )}
        </Card>

        {/* Action Buttons */}
        <Card>
          <Space>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleAction('approve')}
              disabled={
                application.status === ApplicationStatus.COMPLETED ||
                application.status === ApplicationStatus.REJECTED ||
                application.status === ApplicationStatus.CANCELLED
              }
            >
              承認
            </Button>
            <Button
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => handleAction('reject')}
              disabled={
                application.status === ApplicationStatus.COMPLETED ||
                application.status === ApplicationStatus.REJECTED ||
                application.status === ApplicationStatus.CANCELLED
              }
            >
              却下
            </Button>
            <Button
              onClick={() => handleAction('complete')}
              disabled={application.status !== ApplicationStatus.WORK_STARTED}
            >
              作業完了
            </Button>
            <Button
              onClick={() => handleAction('cancel')}
              disabled={
                application.status === ApplicationStatus.COMPLETED ||
                application.status === ApplicationStatus.REJECTED ||
                application.status === ApplicationStatus.CANCELLED
              }
            >
              キャンセル
            </Button>
          </Space>
        </Card>
      </Space>

      {/* Action Modal */}
      <ApprovalActionModal
        visible={actionModalVisible}
        actionType={actionType}
        applicationId={application.id}
        onClose={() => setActionModalVisible(false)}
        onComplete={handleActionComplete}
      />
    </div>
  );
};

export default ApplicationDetailPage;
