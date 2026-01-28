import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  DatePicker,
  Upload,
  message,
  Card,
  Space,
  Typography,
  Row,
  Col,
} from 'antd';
import { UploadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';
import { useForm, Controller } from 'react-hook-form';
import { submitApplication } from '../../services/workflowService';
import { ApplicationType } from '../../types/workflow';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;

interface ConstructionFormData {
  application_date: dayjs.Dayjs;
  applicant_company: string;
  applicant_name: string;
  phone_number: string;
  project_number: string;
  work_content: string;
  work_schedule_start: dayjs.Dayjs;
  work_schedule_end: dayjs.Dayjs;
  work_supervisor: string;
  contact_phone: string;
  department?: string;
  contact_person: string;
}

const ConstructionApplicationPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ConstructionFormData>({
    defaultValues: {
      application_date: dayjs(),
    },
  });

  const onSubmit = async (data: ConstructionFormData) => {
    try {
      setLoading(true);

      // Convert to application data format (construction uses work_content for construction description)
      const applicationData = {
        application_date: data.application_date.format('YYYY-MM-DD'),
        applicant_company: data.applicant_company,
        applicant_name: data.applicant_name,
        phone_number: data.phone_number,
        work_type: '工事', // Fixed for construction
        project_number: data.project_number,
        work_name: '工事申請', // Default name
        work_target: '工事対象', // Placeholder
        work_schedule_start: data.work_schedule_start.format('YYYY-MM-DD'),
        work_schedule_end: data.work_schedule_end.format('YYYY-MM-DD'),
        work_location: '', // Not required for construction
        workers: '', // Not required for construction
        work_supervisor: data.work_supervisor,
        work_content: data.work_content, // This is the construction description
        department: data.department,
        contact_person: data.contact_person,
        contact_phone: data.contact_phone,
      };

      // Convert file list to File objects
      const attachments = fileList
        .filter((file) => file.originFileObj)
        .map((file) => file.originFileObj as File);

      await submitApplication(ApplicationType.CONSTRUCTION, applicationData, attachments);

      message.success('工事申請を提出しました');
      navigate('/dashboard');
    } catch (error: any) {
      message.error(error.response?.data?.message || '申請の提出に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
    setFileList(newFileList);
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/dashboard')}
            style={{ marginBottom: '16px' }}
          >
            ダッシュボードに戻る
          </Button>
          <Title level={2}>工事申請</Title>
        </div>

        <Card>
          <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
            <Title level={4}>基本情報</Title>
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="申請日"
                  validateStatus={errors.application_date ? 'error' : ''}
                  help={errors.application_date?.message}
                  required
                >
                  <Controller
                    name="application_date"
                    control={control}
                    rules={{ required: '申請日は必須です' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        style={{ width: '100%' }}
                        format="YYYY年MM月DD日"
                      />
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="申請会社"
                  validateStatus={errors.applicant_company ? 'error' : ''}
                  help={errors.applicant_company?.message}
                  required
                >
                  <Controller
                    name="applicant_company"
                    control={control}
                    rules={{ required: '申請会社は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="会社名を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="申請者"
                  validateStatus={errors.applicant_name ? 'error' : ''}
                  help={errors.applicant_name?.message}
                  required
                >
                  <Controller
                    name="applicant_name"
                    control={control}
                    rules={{ required: '申請者は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="氏名を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="電話番号"
                  validateStatus={errors.phone_number ? 'error' : ''}
                  help={errors.phone_number?.message}
                  required
                >
                  <Controller
                    name="phone_number"
                    control={control}
                    rules={{
                      required: '電話番号は必須です',
                      pattern: {
                        value: /^[0-9-]+$/,
                        message: '正しい電話番号を入力してください',
                      },
                    }}
                    render={({ field }) => <Input {...field} placeholder="090-1234-5678" />}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Title level={4} style={{ marginTop: '24px' }}>
              工事情報
            </Title>
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label="工事番号"
                  validateStatus={errors.project_number ? 'error' : ''}
                  help={errors.project_number?.message}
                  required
                >
                  <Controller
                    name="project_number"
                    control={control}
                    rules={{ required: '工事番号は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="工事番号を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="工事期間（開始）"
                  validateStatus={errors.work_schedule_start ? 'error' : ''}
                  help={errors.work_schedule_start?.message}
                  required
                >
                  <Controller
                    name="work_schedule_start"
                    control={control}
                    rules={{ required: '工事開始日は必須です' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        format="YYYY年MM月DD日"
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="工事期間（終了）"
                  validateStatus={errors.work_schedule_end ? 'error' : ''}
                  help={errors.work_schedule_end?.message}
                  required
                >
                  <Controller
                    name="work_schedule_end"
                    control={control}
                    rules={{ required: '工事終了日は必須です' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        format="YYYY年MM月DD日"
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item
                  label="工事内容"
                  validateStatus={errors.work_content ? 'error' : ''}
                  help={errors.work_content?.message}
                  required
                >
                  <Controller
                    name="work_content"
                    control={control}
                    rules={{ required: '工事内容は必須です' }}
                    render={({ field }) => (
                      <TextArea {...field} rows={4} placeholder="工事内容を詳しく入力" />
                    )}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Title level={4} style={{ marginTop: '24px' }}>
              責任者・担当者情報
            </Title>
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業責任者"
                  validateStatus={errors.work_supervisor ? 'error' : ''}
                  help={errors.work_supervisor?.message}
                  required
                >
                  <Controller
                    name="work_supervisor"
                    control={control}
                    rules={{ required: '作業責任者は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="責任者名を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="責任者連絡先"
                  validateStatus={errors.contact_phone ? 'error' : ''}
                  help={errors.contact_phone?.message}
                  required
                >
                  <Controller
                    name="contact_phone"
                    control={control}
                    rules={{
                      required: '責任者連絡先は必須です',
                      pattern: {
                        value: /^[0-9-]+$/,
                        message: '正しい電話番号を入力してください',
                      },
                    }}
                    render={({ field }) => <Input {...field} placeholder="090-1234-5678" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item label="担当部署">
                  <Controller
                    name="department"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="部署名を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="担当者"
                  validateStatus={errors.contact_person ? 'error' : ''}
                  help={errors.contact_person?.message}
                  required
                >
                  <Controller
                    name="contact_person"
                    control={control}
                    rules={{ required: '担当者は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="担当者名を入力" />}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Title level={4} style={{ marginTop: '24px' }}>
              添付ファイル
            </Title>
            <Form.Item label="添付ファイル（任意）">
              <Upload
                fileList={fileList}
                onChange={handleFileChange}
                beforeUpload={() => false}
                multiple
              >
                <Button icon={<UploadOutlined />}>ファイルを選択</Button>
              </Upload>
              <div style={{ marginTop: '8px', color: '#666', fontSize: '12px' }}>
                ※ 最大50MBまでのファイルをアップロードできます
              </div>
            </Form.Item>

            <Form.Item style={{ marginTop: '32px' }}>
              <Space>
                <Button type="primary" htmlType="submit" loading={loading} size="large">
                  申請を提出
                </Button>
                <Button onClick={() => navigate('/dashboard')} size="large">
                  キャンセル
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </Space>
    </div>
  );
};

export default ConstructionApplicationPage;
