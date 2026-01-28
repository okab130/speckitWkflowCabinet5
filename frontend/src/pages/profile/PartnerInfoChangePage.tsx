import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  Typography,
  message,
  Divider,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, UserOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { useAuthStore } from '../../stores/authStore';
import { submitPartnerChange } from '../../services/changeService';
import { ChangeType, PartnerContact } from '../../types/changeRequest';
import { validateEmail, validatePhoneNumber, validateAllContacts } from '../../utils/contactValidation';

const { Title, Paragraph, Text } = Typography;

interface FormValues {
  contacts: PartnerContact[];
  comment: string;
  changeType: ChangeType;
}

const PartnerInfoChangePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'add' | 'update' | 'delete'>('add');

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      contacts: [{ name: '', email: '', phoneNumber: '' }],
      comment: '',
      changeType: ChangeType.CONTACT_ADD,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'contacts',
  });

  const onSubmit = async (values: FormValues) => {
    // Validate contacts
    const validationErrors = validateAllContacts(values.contacts);
    if (validationErrors.length > 0) {
      message.error(validationErrors.join('\n'));
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        changeType: activeTab === 'add' ? ChangeType.CONTACT_ADD : 
                   activeTab === 'update' ? ChangeType.CONTACT_UPDATE : 
                   ChangeType.CONTACT_DELETE,
        contact: values.contacts[0],
        comment: values.comment,
      };

      await submitPartnerChange(user?.partnerId || user?.id || '', payload);
      message.success('連絡先の変更申請を提出しました。審査をお待ちください。');
      reset();
      setActiveTab('add');
    } catch (error) {
      message.error('変更申請の提出に失敗しました。もう一度お試しください。');
      console.error('Submit partner change failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
      <Title level={2}>
        <UserOutlined style={{ marginRight: 8 }} />
        パートナー情報の変更申請
      </Title>

      <Card style={{ marginBottom: 24 }}>
        <Paragraph>
          パートナー企業の連絡先情報の追加、更新、削除を申請できます。
          申請内容は管理者による審査が必要です。
        </Paragraph>

        <Divider />

        {/* Tab-like selector */}
        <div style={{ marginBottom: 24, display: 'flex', gap: 8 }}>
          <Button
            type={activeTab === 'add' ? 'primary' : 'default'}
            onClick={() => {
              setActiveTab('add');
              reset({ contacts: [{ name: '', email: '', phoneNumber: '' }], comment: '' });
            }}
          >
            連絡先を追加
          </Button>
          <Button
            type={activeTab === 'update' ? 'primary' : 'default'}
            onClick={() => {
              setActiveTab('update');
              reset({ contacts: [{ name: '', email: '', phoneNumber: '' }], comment: '' });
            }}
          >
            連絡先を更新
          </Button>
          <Button
            type={activeTab === 'delete' ? 'primary' : 'default'}
            onClick={() => {
              setActiveTab('delete');
              reset({ contacts: [{ name: '', email: '', phoneNumber: '' }], comment: '' });
            }}
          >
            連絡先を削除
          </Button>
        </div>

        {/* Form */}
        <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
          {fields.map((field, index) => (
            <div key={field.id} style={{ marginBottom: 24, padding: '16px', backgroundColor: '#fafafa', borderRadius: 4 }}>
              <div style={{ marginBottom: 8 }}>
                <Text strong>連絡先 {index + 1}</Text>
              </div>

              {/* Name Field */}
              <Form.Item
                label="氏名"
                required
                help={errors.contacts?.[index]?.name?.message}
              >
                <Controller
                  name={`contacts.${index}.name`}
                  control={control}
                  rules={{
                    required: '氏名は必須です',
                    minLength: { value: 2, message: '氏名は2文字以上で入力してください' },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="氏名を入力"
                      prefix={<UserOutlined />}
                    />
                  )}
                />
              </Form.Item>

              {/* Email Field */}
              <Form.Item
                label="メールアドレス"
                required
                help={errors.contacts?.[index]?.email?.message}
              >
                <Controller
                  name={`contacts.${index}.email`}
                  control={control}
                  rules={{
                    required: 'メールアドレスは必須です',
                    validate: (value) => validateEmail(value) || true,
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder="example@company.com"
                      prefix={<MailOutlined />}
                    />
                  )}
                />
              </Form.Item>

              {/* Phone Number Field */}
              <Form.Item
                label="電話番号"
                help={errors.contacts?.[index]?.phoneNumber?.message}
              >
                <Controller
                  name={`contacts.${index}.phoneNumber`}
                  control={control}
                  rules={{
                    validate: (value) => !value || validatePhoneNumber(value) || true,
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="090-xxxx-xxxx または +81-xx-xxxx-xxxx"
                      prefix={<PhoneOutlined />}
                    />
                  )}
                />
              </Form.Item>

              {/* Remove Button */}
              {fields.length > 1 && (
                <Button
                  type="text"
                  danger
                  onClick={() => remove(index)}
                  icon={<MinusCircleOutlined />}
                  block
                >
                  この連絡先を削除
                </Button>
              )}
            </div>
          ))}

          {activeTab === 'add' && (
            <Button
              type="dashed"
              onClick={() => append({ name: '', email: '', phoneNumber: '' })}
              block
              icon={<PlusOutlined />}
              style={{ marginBottom: 24 }}
            >
              別の連絡先を追加
            </Button>
          )}

          {/* Comment Field */}
          <Form.Item label="変更理由（オプション）">
            <Controller
              name="comment"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  placeholder="変更理由や備考を入力"
                  rows={4}
                />
              )}
            />
          </Form.Item>

          <Divider />

          {/* Action Buttons */}
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => navigate('/dashboard')}>
              キャンセル
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
            >
              申請を提出
            </Button>
          </Space>
        </Form>
      </Card>

      {/* Help Section */}
      <Card title="ご注意" type="inner" style={{ marginTop: 24 }}>
        <ul>
          <li>新規追加の場合は、最低1名の連絡先が必要です</li>
          <li>メールアドレスは企業内で重複することはできません</li>
          <li>電話番号は国内形式（090-xxxx-xxxx）または国際形式（+81-xx-xxxx-xxxx）で入力してください</li>
          <li>申請内容は管理者による審査が必要です。審査結果はメールでお知らせします</li>
        </ul>
      </Card>
    </div>
  );
};

export default PartnerInfoChangePage;
