import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Alert, Typography, Divider, Space, Dropdown } from 'antd';
import { UserOutlined, LockOutlined, DownOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useAuthStore } from '../../stores/authStore';

const { Title } = Typography;

/**
 * Login Page Component
 * Email/password authentication form
 */
const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, error, clearError } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registration menu items
  const registrationMenuItems: MenuProps['items'] = [
    {
      key: 'partner',
      label: '取引先として登録',
      onClick: () => navigate('/register/partner'),
    },
    {
      key: 'enduser',
      label: '一般利用者として登録',
      onClick: () => navigate('/register/enduser'),
    },
  ];

  const onFinish = async (values: { email: string; password: string }) => {
    setIsSubmitting(true);
    clearError();

    try {
      await login(values);
      // Redirect to dashboard on successful login
      navigate('/dashboard');
    } catch (err) {
      // Error is already handled in store
      console.error('[LoginPage] Login failed:', err);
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
      }}
    >
      <Card
        style={{
          width: 400,
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>承認ワークフローキャビネット</Title>
          <p style={{ color: '#666' }}>ログイン</p>
        </div>

        {error && (
          <Alert
            message="ログイン失敗"
            description={error}
            type="error"
            showIcon
            closable
            onClose={clearError}
            style={{ marginBottom: 24 }}
          />
        )}

        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              {
                required: true,
                message: 'メールアドレスを入力してください',
              },
              {
                type: 'email',
                message: '有効なメールアドレスを入力してください',
              },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="メールアドレス"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              {
                required: true,
                message: 'パスワードを入力してください',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="パスワード"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              block
            >
              ログイン
            </Button>
          </Form.Item>
        </Form>

        <Divider plain>または</Divider>

        <div style={{ textAlign: 'center' }}>
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Dropdown menu={{ items: registrationMenuItems }} trigger={['click']}>
              <Button block size="large">
                新規登録 <DownOutlined />
              </Button>
            </Dropdown>
            <p style={{ color: '#999', fontSize: 12, margin: 0 }}>
              登録申請後、管理者による承認が必要です
            </p>
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
