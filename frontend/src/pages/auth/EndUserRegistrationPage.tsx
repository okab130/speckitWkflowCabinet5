import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, DatePicker, Space, message } from 'antd';
import { useForm, Controller } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';
import registrationService from '../../services/registrationService';
import { EndUserRegistrationData } from '../../types/registration';

const { Title } = Typography;
const { TextArea } = Input;

interface FormValues {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  birthDate: Dayjs | null;
  address: string;
  pdfEncryptionPassword: string;
  confirmPdfPassword: string;
}

/**
 * End User Registration Page Component
 * Form for end user registration
 */
const EndUserRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      fullName: '',
      birthDate: null,
      address: '',
      pdfEncryptionPassword: '',
      confirmPdfPassword: '',
    },
  });

  const password = watch('password');
  const pdfEncryptionPassword = watch('pdfEncryptionPassword');

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);

    try {
      const data: EndUserRegistrationData = {
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : '',
        address: values.address,
        pdfEncryptionPassword: values.pdfEncryptionPassword,
      };

      await registrationService.submitEndUserRegistration(data);
      message.success('登録申請が送信されました。承認をお待ちください。');
      navigate('/login');
    } catch (error) {
      message.error('登録申請に失敗しました。もう一度お試しください。');
      console.error('[EndUserRegistrationPage] Registration failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#f0f2f5',
        padding: '20px',
      }}
    >
      <Card
        style={{
          width: 500,
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>エンドユーザー登録</Title>
          <p style={{ color: '#666' }}>利用者情報を入力してください</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              メールアドレス <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'メールアドレスを入力してください',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: '有効なメールアドレスを入力してください',
                },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="メールアドレス"
                  status={errors.email ? 'error' : ''}
                />
              )}
            />
            {errors.email && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.email.message}
              </div>
            )}
          </div>

          {/* Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              パスワード <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: 'パスワードを入力してください',
                minLength: {
                  value: 8,
                  message: 'パスワードは8文字以上で入力してください',
                },
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  placeholder="パスワード（8文字以上）"
                  status={errors.password ? 'error' : ''}
                />
              )}
            />
            {errors.password && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.password.message}
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              パスワード（確認） <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: 'パスワード（確認）を入力してください',
                validate: (value) =>
                  value === password || 'パスワードが一致しません',
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  placeholder="パスワード（確認）"
                  status={errors.confirmPassword ? 'error' : ''}
                />
              )}
            />
            {errors.confirmPassword && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.confirmPassword.message}
              </div>
            )}
          </div>

          {/* Full Name */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              氏名 <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="fullName"
              control={control}
              rules={{ required: '氏名を入力してください' }}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="氏名"
                  status={errors.fullName ? 'error' : ''}
                />
              )}
            />
            {errors.fullName && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.fullName.message}
              </div>
            )}
          </div>

          {/* Birth Date */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              生年月日 <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="birthDate"
              control={control}
              rules={{ required: '生年月日を選択してください' }}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  placeholder="生年月日を選択"
                  style={{ width: '100%' }}
                  status={errors.birthDate ? 'error' : ''}
                  format="YYYY-MM-DD"
                />
              )}
            />
            {errors.birthDate && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.birthDate.message}
              </div>
            )}
          </div>

          {/* Address */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>住所</label>
            <Controller
              name="address"
              control={control}
              render={({ field }) => (
                <TextArea {...field} placeholder="住所（任意）" rows={3} />
              )}
            />
          </div>

          {/* PDF Encryption Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              PDF暗号化パスワード <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="pdfEncryptionPassword"
              control={control}
              rules={{
                required: 'PDF暗号化パスワードを入力してください',
                minLength: {
                  value: 8,
                  message: 'パスワードは8文字以上で入力してください',
                },
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  placeholder="PDF暗号化パスワード（8文字以上）"
                  status={errors.pdfEncryptionPassword ? 'error' : ''}
                />
              )}
            />
            {errors.pdfEncryptionPassword && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.pdfEncryptionPassword.message}
              </div>
            )}
          </div>

          {/* Confirm PDF Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              PDF暗号化パスワード（確認） <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="confirmPdfPassword"
              control={control}
              rules={{
                required: 'PDF暗号化パスワード（確認）を入力してください',
                validate: (value) =>
                  value === pdfEncryptionPassword ||
                  'PDF暗号化パスワードが一致しません',
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  placeholder="PDF暗号化パスワード（確認）"
                  status={errors.confirmPdfPassword ? 'error' : ''}
                />
              )}
            />
            {errors.confirmPdfPassword && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.confirmPdfPassword.message}
              </div>
            )}
          </div>

          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              block
              size="large"
            >
              登録申請を送信
            </Button>

            <Button type="link" onClick={() => navigate('/login')} block>
              ログイン画面に戻る
            </Button>
          </Space>
        </form>
      </Card>
    </div>
  );
};

export default EndUserRegistrationPage;
