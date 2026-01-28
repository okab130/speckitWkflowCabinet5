import React, { useState } from 'react';
import { Form, Select, DatePicker, Button, Space, Row, Col } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { ApplicationType, ApplicationStatus, ApplicationFilters } from '../types/workflow';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface ApplicationSearchFilterProps {
  onFilterChange: (filters: ApplicationFilters) => void;
}

const ApplicationSearchFilter: React.FC<ApplicationSearchFilterProps> = ({ onFilterChange }) => {
  const [form] = Form.useForm();
  const [applicationType, setApplicationType] = useState<ApplicationType | undefined>();
  const [status, setStatus] = useState<ApplicationStatus | undefined>();
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  const handleSearch = () => {
    const filters: ApplicationFilters = {};

    if (applicationType) {
      filters.applicationType = applicationType;
    }

    if (status) {
      filters.status = status;
    }

    if (dateRange && dateRange[0] && dateRange[1]) {
      filters.startDate = dateRange[0].format('YYYY-MM-DD');
      filters.endDate = dateRange[1].format('YYYY-MM-DD');
    }

    onFilterChange(filters);
  };

  const handleReset = () => {
    form.resetFields();
    setApplicationType(undefined);
    setStatus(undefined);
    setDateRange(null);
    onFilterChange({});
  };

  return (
    <Form form={form} layout="vertical">
      <Row gutter={16}>
        <Col xs={24} sm={12} md={6}>
          <Form.Item label="申請種別" name="applicationType">
            <Select
              placeholder="すべて"
              allowClear
              onChange={(value) => setApplicationType(value)}
            >
              <Option value={ApplicationType.WORK}>作業申請</Option>
              <Option value={ApplicationType.CONSTRUCTION}>工事申請</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Form.Item label="ステータス" name="status">
            <Select placeholder="すべて" allowClear onChange={(value) => setStatus(value)}>
              <Option value={ApplicationStatus.SUBMITTED}>提出済</Option>
              <Option value={ApplicationStatus.RECEPTION_DONE}>受付完了</Option>
              <Option value={ApplicationStatus.APPROVED}>承認済</Option>
              <Option value={ApplicationStatus.WORK_STARTED}>作業開始</Option>
              <Option value={ApplicationStatus.COMPLETED}>完了</Option>
              <Option value={ApplicationStatus.REJECTED}>却下</Option>
              <Option value={ApplicationStatus.CANCELLED}>キャンセル</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Form.Item label="申請日範囲" name="dateRange">
            <RangePicker
              format="YYYY-MM-DD"
              style={{ width: '100%' }}
              onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null] | null)}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Form.Item label=" ">
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                検索
              </Button>
              <Button icon={<ClearOutlined />} onClick={handleReset}>
                クリア
              </Button>
            </Space>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default ApplicationSearchFilter;
