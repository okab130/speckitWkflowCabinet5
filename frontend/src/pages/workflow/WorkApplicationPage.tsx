import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  DatePicker,
  Select,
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
import { ApplicationType, WorkApplicationData } from '../../types/workflow';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface FormData extends Omit<WorkApplicationData, 'application_date' | 'work_schedule_start' | 'work_schedule_end'> {
  application_date: dayjs.Dayjs;
  work_schedule_start: dayjs.Dayjs;
  work_schedule_end: dayjs.Dayjs;
}

const WorkApplicationPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      application_date: dayjs(),
      work_type: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);

      // Convert dayjs objects to ISO strings
      const applicationData: WorkApplicationData = {
        application_date: data.application_date.format('YYYY-MM-DD'),
        applicant_company: data.applicant_company,
        applicant_name: data.applicant_name,
        phone_number: data.phone_number,
        work_type: data.work_type,
        project_number: data.project_number,
        work_name: data.work_name,
        work_target: data.work_target,
        work_schedule_start: data.work_schedule_start.format('YYYY-MM-DD HH:mm'),
        work_schedule_end: data.work_schedule_end.format('YYYY-MM-DD HH:mm'),
        work_location: data.work_location,
        workers: data.workers,
        work_supervisor: data.work_supervisor,
        work_content: data.work_content,
        department: data.department,
        contact_person: data.contact_person,
        contact_phone: data.contact_phone,
      };

      // Convert file list to File objects
      const attachments = fileList
        .filter((file) => file.originFileObj)
        .map((file) => file.originFileObj as File);

      await submitApplication(ApplicationType.WORK, applicationData, attachments);

      message.success('作業申請を提出しました');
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
          <Title level={2}>作業申請</Title>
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
              作業情報
            </Title>
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業種別"
                  validateStatus={errors.work_type ? 'error' : ''}
                  help={errors.work_type?.message}
                  required
                >
                  <Controller
                    name="work_type"
                    control={control}
                    rules={{ required: '作業種別は必須です' }}
                    render={({ field }) => (
                      <Select {...field} placeholder="種別を選択">
                        <Option value="工事">工事</Option>
                        <Option value="案件対応">案件対応</Option>
                        <Option value="障害対応">障害対応</Option>
                        <Option value="その他">その他</Option>
                      </Select>
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item label="工事番号・案件番号">
                  <Controller
                    name="project_number"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="番号を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業名"
                  validateStatus={errors.work_name ? 'error' : ''}
                  help={errors.work_name?.message}
                  required
                >
                  <Controller
                    name="work_name"
                    control={control}
                    rules={{ required: '作業名は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="作業名を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label="作業対象"
                  validateStatus={errors.work_target ? 'error' : ''}
                  help={errors.work_target?.message}
                  required
                >
                  <Controller
                    name="work_target"
                    control={control}
                    rules={{ required: '作業対象は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="作業対象を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label="作業場所"
                  validateStatus={errors.work_location ? 'error' : ''}
                  help={errors.work_location?.message}
                  required
                >
                  <Controller
                    name="work_location"
                    control={control}
                    rules={{ required: '作業場所は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="場所を入力" />}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業予定開始時間"
                  validateStatus={errors.work_schedule_start ? 'error' : ''}
                  help={errors.work_schedule_start?.message}
                  required
                >
                  <Controller
                    name="work_schedule_start"
                    control={control}
                    rules={{ required: '作業予定開始時間は必須です' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        showTime
                        format="YYYY-MM-DD HH:mm"
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業予定終了時間"
                  validateStatus={errors.work_schedule_end ? 'error' : ''}
                  help={errors.work_schedule_end?.message}
                  required
                >
                  <Controller
                    name="work_schedule_end"
                    control={control}
                    rules={{ required: '作業予定終了時間は必須です' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        showTime
                        format="YYYY-MM-DD HH:mm"
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="作業者"
                  validateStatus={errors.workers ? 'error' : ''}
                  help={errors.workers?.message}
                  required
                >
                  <Controller
                    name="workers"
                    control={control}
                    rules={{ required: '作業者は必須です' }}
                    render={({ field }) => <Input {...field} placeholder="作業者名を入力" />}
                  />
                </Form.Item>
              </Col>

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

              <Col xs={24}>
                <Form.Item
                  label="作業内容"
                  validateStatus={errors.work_content ? 'error' : ''}
                  help={errors.work_content?.message}
                  required
                >
                  <Controller
                    name="work_content"
                    control={control}
                    rules={{ required: '作業内容は必須です' }}
                    render={({ field }) => (
                      <TextArea {...field} rows={4} placeholder="作業内容を詳しく入力" />
                    )}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Title level={4} style={{ marginTop: '24px' }}>
              担当者情報
            </Title>
            <Row gutter={16}>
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

              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label="担当者連絡先"
                  validateStatus={errors.contact_phone ? 'error' : ''}
                  help={errors.contact_phone?.message}
                  required
                >
                  <Controller
                    name="contact_phone"
                    control={control}
                    rules={{
                      required: '担当者連絡先は必須です',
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

export default WorkApplicationPage;
