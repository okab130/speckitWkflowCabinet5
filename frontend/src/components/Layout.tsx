import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Layout as AntLayout, Menu, Avatar, Dropdown, Space } from 'antd';
import {
  DashboardOutlined,
  FolderOutlined,
  FileTextOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  LockOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useAuthStore } from '../stores/authStore';
import { UserType } from '../types/user';

const { Header, Sider, Content } = AntLayout;

/**
 * Main Layout Component
 * Provides navigation and layout structure for authenticated pages
 */
const Layout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('[Layout] Logout error:', error);
    }
  };

  // User menu items
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'プロフィール',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'ログアウト',
      onClick: handleLogout,
    },
  ];

  // Navigation menu items based on user type
  const getMenuItems = (): MenuProps['items'] => {
    const baseItems: MenuProps['items'] = [
      {
        key: 'dashboard',
        icon: <DashboardOutlined />,
        label: 'ダッシュボード',
        onClick: () => navigate('/dashboard'),
      },
      {
        key: 'cabinet',
        icon: <FolderOutlined />,
        label: 'キャビネット',
        onClick: () => navigate('/cabinet'),
      },
    ];

    // Add workflow menu for partner and end users
    if (user?.userType === UserType.PARTNER || user?.userType === UserType.ENDUSER) {
      baseItems.push({
        key: 'workflow',
        icon: <FileTextOutlined />,
        label: 'ワークフロー',
        onClick: () => navigate('/workflow'),
      });
    }

    // Add admin menu for admin and internal users
    if (user?.userType === UserType.ADMIN || user?.userType === UserType.INTERNAL) {
      baseItems.push({
        key: 'admin',
        label: '管理',
        icon: <SettingOutlined />,
        children: [
          {
            key: 'admin-dashboard',
            label: '管理ダッシュボード',
            onClick: () => navigate('/admin/dashboard'),
          },
          {
            key: 'admin-registrations',
            label: 'ユーザー登録申請',
            onClick: () => navigate('/admin/registrations'),
          },
          {
            key: 'admin-roles',
            label: 'ロール管理',
            onClick: () => navigate('/admin/roles'),
          },
          {
            key: 'admin-folder-permissions',
            label: 'フォルダ権限',
            icon: <LockOutlined />,
            onClick: () => navigate('/admin/folder-permissions'),
          },
        ],
      });
    }

    return baseItems;
  };

  // Get current selected menu key from pathname
  const getSelectedKey = (): string => {
    const pathname = window.location.pathname;
    if (pathname.startsWith('/dashboard')) return 'dashboard';
    if (pathname.startsWith('/cabinet')) return 'cabinet';
    if (pathname.startsWith('/workflow')) return 'workflow';
    if (pathname.startsWith('/admin')) {
      if (pathname.includes('/registrations')) return 'admin-registrations';
      if (pathname.includes('/roles')) return 'admin-roles';
      if (pathname.includes('/folder-permissions')) return 'admin-folder-permissions';
      if (pathname.includes('/dashboard')) return 'admin-dashboard';
      return 'admin';
    }
    return 'dashboard';
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        style={{
          background: '#001529',
        }}
      >
        <div
          style={{
            height: 32,
            margin: 16,
            color: '#fff',
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          キャビネット
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={getMenuItems()}
        />
      </Sider>

      {/* Main Content Area */}
      <AntLayout>
        {/* Header */}
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Space>
            <span style={{ marginRight: 8 }}>
              {user?.detail?.fullName || user?.email}
            </span>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar
                icon={<UserOutlined />}
                style={{ cursor: 'pointer', backgroundColor: '#1890ff' }}
              />
            </Dropdown>
          </Space>
        </Header>

        {/* Content */}
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: '#fff',
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
