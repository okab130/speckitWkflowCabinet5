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
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { useAuthStore } from '../../stores/authStore';
import { submitEndUserChange } from '../../services/changeService';
import { EndUserInfoChangePayload } from '../../types/changeRequest';
import { validatePasswordPolicy, validateBirthDate } from '../../utils/contactValidation';

const { Title, Paragraph } = Typography;

interface FormValues {
  fullName?: string;
  birthDate?: string;
  address?: string;
  newPassword?: string;
  confirmPassword?: string;
  comment?: string;
}

const EndUserInfoChangePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      fullName: user?.detail?.fullName || '',
      birthDate: user?.detail?.birthDate || '',
      address: user?.detail?.address || '',
      newPassword: '',
      confirmPassword: '',
      comment: '',
    },
  });

  const newPassword = watch('newPassword');
  const fullName = watch('fullName');
  const birthDate = watch('birthDate');
  const address = watch('address');

  const hasChanges =
    fullName !== user?.detail?.fullName ||
    birthDate !== user?.detail?.birthDate ||
    address !== user?.detail?.address ||
    newPassword;

  const onSubmit = async (values: FormValues) => {
    // Validate password if provided
    if (values.newPassword) {
      if (!values.confirmPassword) {
        message.error('パスワード確認は必須です');
        return;
      }
      if (values.newPassword !== values.confirmPassword) {
        message.error('パスワードが一致しません');
        return;
      }
    }

    // Check if at least one field has changed
    const hasChanges =
      fullName !== user?.detail?.fullName ||
      birthDate !== user?.detail?.birthDate ||
      address !== user?.detail?.address ||
      values.newPassword;

    if (!hasChanges) {
      message.warning('変更内容がありません');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: EndUserInfoChangePayload = {
        fullName: fullName !== user?.detail?.fullName ? fullName : undefined,
        birthDate: birthDate !== user?.detail?.birthDate ? birthDate : undefined,
        address: address !== user?.detail?.address ? address : undefined,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
        comment: values.comment,
      };

      // Remove undefined fields
      Object.keys(payload).forEach((key) => {
        if (payload[key as keyof EndUserInfoChangePayload] === undefined) {
          delete payload[key as keyof EndUserInfoChangePayload];
        }
      });

      await submitEndUserChange(user?.id || '', payload);
      message.success('プロフィール変更の申請を提出しました。審査をお待ちください。');
      reset();
      setActiveTab('profile');
    } catch (error) {
      message.error('変更申請の提出に失敗しました。もう一度お試しください。');
      console.error('Submit end user change failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
      <Title level={2}>
        <UserOutlined style={{ marginRight: 8 }} />
        プロフィール情報の変更申請
      </Title>

      <Card style={{ marginBottom: 24 }}>
        <Paragraph>
          プロフィール情報またはパスワードの変更を申請できます。
          申請内容は管理者による審査が必要です。
        </Paragraph>

        <Divider />

        {/* Tab-like selector */}
        <div style={{ marginBottom: 24, display: 'flex', gap: 8 }}>
          <Button
            type={activeTab === 'profile' ? 'primary' : 'default'}
            onClick={() => setActiveTab('profile')}
          >
            プロフィール編集
          </Button>
          <Button
            type={activeTab === 'password' ? 'primary' : 'default'}
            onClick={() => setActiveTab('password')}
          >
            パスワード変更
          </Button>
        </div>

        {/* Form */}
        <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
          {activeTab === 'profile' && (
            <>
              {/* Full Name Field */}
              <Form.Item
                label="氏名"
                help={errors.fullName?.message}
              >
                <Controller
                  name="fullName"
                  control={control}
                  rules={{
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

              {/* Birth Date Field */}
              <Form.Item
                label="生年月日"
                help={errors.birthDate?.message || '形式: YYYY-MM-DD'}
              >
                <Controller
                  name="birthDate"
                  control={control}
                  rules={{
                    validate: (value) => !value || validateBirthDate(value) || true,
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="date"
                      placeholder="YYYY-MM-DD"
                    />
                  )}
                />
              </Form.Item>

              {/* Address Field */}
              <Form.Item
                label="住所"
                help={errors.address?.message}
              >
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <Input.TextArea
                      {...field}
                      placeholder="住所を入力"
                      rows={3}
                    />
                  )}
                />
              </Form.Item>
            </>
          )}

          {activeTab === 'password' && (
            <>
              {/* New Password Field */}
              <Form.Item
                label="新しいパスワード"
                help={errors.newPassword?.message || 'パスワードは8文字以上で、大文字、小文字、数字、特殊文字を含む必要があります'}
              >
                <Controller
                  name="newPassword"
                  control={control}
                  rules={{
                    validate: (value) => !value || validatePasswordPolicy(value) || true,
                  }}
                  render={({ field }) => (
                    <Input.Password
                      {...field}
                      placeholder="新しいパスワードを入力"
                      prefix={<LockOutlined />}
                    />
                  )}
                />
              </Form.Item>

              {/* Confirm Password Field */}
              <Form.Item
                label="パスワード（確認）"
                help={errors.confirmPassword?.message}
              >
                <Controller
                  name="confirmPassword"
                  control={control}
                  rules={{
                    validate: (value) =>
                      !newPassword || value === newPassword || 'パスワードが一致しません',
                  }}
                  render={({ field }) => (
                    <Input.Password
                      {...field}
                      placeholder="パスワードを再入力"
                      prefix={<LockOutlined />}
                    />
                  )}
                />
              </Form.Item>
            </>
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
              disabled={!hasChanges && activeTab === 'profile'}
            >
              申請を提出
            </Button>
          </Space>
        </Form>
      </Card>

      {/* Help Section */}
      <Card title="ご注意" type="inner" style={{ marginTop: 24 }}>
        <ul>
          <li>変更内容は管理者による審査が必要です</li>
          <li>審査結果はメールでお知らせします</li>
          {activeTab === 'password' && (
            <>
              <li>パスワードは8文字以上である必要があります</li>
              <li>大文字、小文字、数字、特殊文字をそれぞれ1文字以上含む必要があります</li>
              <li>現在のパスワードでの認証は別途必要です</li>
            </>
          )}
        </ul>
      </Card>
    </div>
  );
};

export default EndUserInfoChangePage;
