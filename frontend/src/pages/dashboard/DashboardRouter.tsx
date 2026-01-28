import React from 'react';
import { Spin } from 'antd';
import { useAuthStore } from '../../stores/authStore';
import { UserType } from '../../types/user';
import AdminDashboard from './AdminDashboard';
import InternalDashboard from './InternalDashboard';
import PartnerDashboard from './PartnerDashboard';
import EndUserDashboard from './EndUserDashboard';

const DashboardRouter: React.FC = () => {
  const { user, isLoading } = useAuthStore();

  if (isLoading || !user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="読み込み中..." />
      </div>
    );
  }

  switch (user.userType) {
    case UserType.ADMIN:
      return <AdminDashboard />;
    case UserType.INTERNAL:
      return <InternalDashboard />;
    case UserType.PARTNER:
      return <PartnerDashboard />;
    case UserType.ENDUSER:
      return <EndUserDashboard />;
    default:
      return <div>無効なユーザータイプです</div>;
  }
};

export default DashboardRouter;
