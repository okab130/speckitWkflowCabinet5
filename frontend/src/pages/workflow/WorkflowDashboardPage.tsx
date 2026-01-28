import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Space,
  Spin,
  message,
  Empty,
  Pagination,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { getApplications } from '../../services/workflowService';
import { WorkflowApplication, ApplicationStatus, ApplicationFilters } from '../../types/workflow';
import ApplicationListTable from '../../components/ApplicationListTable';
import ApplicationSearchFilter from '../../components/ApplicationSearchFilter';

const { Title } = Typography;

const WorkflowDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState<WorkflowApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [filters, setFilters] = useState<ApplicationFilters>({});
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const fetchApplications = async (page: number, newFilters?: ApplicationFilters) => {
    try {
      setLoading(true);
      const response = await getApplications({
        ...filters,
        ...newFilters,
        page,
        limit: pageSize,
      });

      setApplications(response.data);
      setTotal(response.pagination?.total || 0);
      
      // Calculate stats
      const pending = response.data.filter(
        (app) => app.status === ApplicationStatus.SUBMITTED || app.status === ApplicationStatus.RECEPTION_DONE
      ).length;
      const approved = response.data.filter(
        (app) => app.status === ApplicationStatus.APPROVED || app.status === ApplicationStatus.COMPLETED
      ).length;
      const rejected = response.data.filter((app) => app.status === ApplicationStatus.REJECTED).length;

      setStats({
        total: response.pagination?.total || 0,
        pending,
        approved,
        rejected,
      });
    } catch (error: any) {
      message.error(error.response?.data?.message || '申請の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(1);
  }, []);

  const handleFilterChange = (newFilters: ApplicationFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    fetchApplications(1, newFilters);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchApplications(page);
  };

  const handleViewDetail = (applicationId: string) => {
    navigate(`/workflow/applications/${applicationId}`);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2}>ワークフロー申請管理</Title>

        {/* Statistics */}
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="総申請数"
                value={stats.total}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="保留中"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="承認済"
                value={stats.approved}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="却下"
                value={stats.rejected}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Search Filter */}
        <Card>
          <ApplicationSearchFilter onFilterChange={handleFilterChange} />
        </Card>

        {/* Applications Table */}
        <Card title="申請一覧">
          <Spin spinning={loading}>
            {applications.length === 0 ? (
              <Empty description="申請がありません" />
            ) : (
              <>
                <ApplicationListTable
                  applications={applications}
                  onViewDetail={handleViewDetail}
                  loading={loading}
                />
                <div style={{ marginTop: '16px', textAlign: 'right' }}>
                  <Pagination
                    current={currentPage}
                    total={total}
                    pageSize={pageSize}
                    onChange={handlePageChange}
                    showSizeChanger={false}
                    showTotal={(total) => `全 ${total} 件`}
                  />
                </div>
              </>
            )}
          </Spin>
        </Card>
      </Space>
    </div>
  );
};

export default WorkflowDashboardPage;
