import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, Space, message } from 'antd';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import registrationService from '../../services/registrationService';
import { PartnerRegistrationData, ContactInfo } from '../../types/registration';

const { Title } = Typography;
const { TextArea } = Input;

interface FormValues {
  companyName: string;
  companyAddress: string;
  pdfEncryptionPassword: string;
  contacts: Array<{
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
  }>;
}

/**
 * Partner Registration Page Component
 * Form for partner company registration with contact persons
 */
const PartnerRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      companyName: '',
      companyAddress: '',
      pdfEncryptionPassword: '',
      contacts: [{ name: '', email: '', password: '', phoneNumber: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'contacts',
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);

    try {
      const data: PartnerRegistrationData = {
        companyName: values.companyName,
        companyAddress: values.companyAddress,
        pdfEncryptionPassword: values.pdfEncryptionPassword,
        contacts: values.contacts.map((contact) => ({
          name: contact.name,
          email: contact.email,
          password: contact.password,
          phoneNumber: contact.phoneNumber,
        })),
      };

      await registrationService.submitPartnerRegistration(data);
      message.success('登録申請が送信されました。承認をお待ちください。');
      navigate('/login');
    } catch (error) {
      message.error('登録申請に失敗しました。もう一度お試しください。');
      console.error('[PartnerRegistrationPage] Registration failed:', error);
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
          width: 600,
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>パートナー企業登録</Title>
          <p style={{ color: '#666' }}>企業情報と担当者情報を入力してください</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Company Name */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              企業名 <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="companyName"
              control={control}
              rules={{ required: '企業名を入力してください' }}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="企業名"
                  status={errors.companyName ? 'error' : ''}
                />
              )}
            />
            {errors.companyName && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.companyName.message}
              </div>
            )}
          </div>

          {/* Company Address */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>
              企業住所 <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="companyAddress"
              control={control}
              rules={{ required: '企業住所を入力してください' }}
              render={({ field }) => (
                <TextArea
                  {...field}
                  placeholder="企業住所"
                  rows={3}
                  status={errors.companyAddress ? 'error' : ''}
                />
              )}
            />
            {errors.companyAddress && (
              <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                {errors.companyAddress.message}
              </div>
            )}
          </div>

          {/* PDF Encryption Password */}
          <div style={{ marginBottom: 24 }}>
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

          {/* Contact Persons */}
          <div style={{ marginBottom: 16 }}>
            <Title level={4}>担当者情報（1〜3名）</Title>
            {fields.map((field, index) => (
              <Card
                key={field.id}
                size="small"
                style={{ marginBottom: 16 }}
                title={`担当者 ${index + 1}`}
                extra={
                  fields.length > 1 && (
                    <Button
                      type="text"
                      danger
                      icon={<MinusCircleOutlined />}
                      onClick={() => remove(index)}
                    >
                      削除
                    </Button>
                  )
                }
              >
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', marginBottom: 4 }}>
                    氏名 <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name={`contacts.${index}.name`}
                    control={control}
                    rules={{ required: '氏名を入力してください' }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="氏名"
                        status={errors.contacts?.[index]?.name ? 'error' : ''}
                      />
                    )}
                  />
                  {errors.contacts?.[index]?.name && (
                    <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                      {errors.contacts[index]?.name?.message}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', marginBottom: 4 }}>
                    メールアドレス <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name={`contacts.${index}.email`}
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
                        status={errors.contacts?.[index]?.email ? 'error' : ''}
                      />
                    )}
                  />
                  {errors.contacts?.[index]?.email && (
                    <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                      {errors.contacts[index]?.email?.message}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', marginBottom: 4 }}>
                    電話番号 <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name={`contacts.${index}.phoneNumber`}
                    control={control}
                    rules={{ required: '電話番号を入力してください' }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="電話番号"
                        status={errors.contacts?.[index]?.phoneNumber ? 'error' : ''}
                      />
                    )}
                  />
                  {errors.contacts?.[index]?.phoneNumber && (
                    <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                      {errors.contacts[index]?.phoneNumber?.message}
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 4 }}>
                    パスワード <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name={`contacts.${index}.password`}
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
                        status={errors.contacts?.[index]?.password ? 'error' : ''}
                      />
                    )}
                  />
                  {errors.contacts?.[index]?.password && (
                    <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                      {errors.contacts[index]?.password?.message}
                    </div>
                  )}
                </div>
              </Card>
            ))}

            {fields.length < 3 && (
              <Button
                type="dashed"
                onClick={() =>
                  append({ name: '', email: '', password: '', phoneNumber: '' })
                }
                block
                icon={<PlusOutlined />}
              >
                担当者を追加
              </Button>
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

            <Button
              type="link"
              onClick={() => navigate('/login')}
              block
            >
              ログイン画面に戻る
            </Button>
          </Space>
        </form>
      </Card>
    </div>
  );
};

export default PartnerRegistrationPage;
