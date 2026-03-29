import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Form, InputNumber, message, Row, Col, Statistic } from 'antd';
import { LockOutlined, EditOutlined, SyncOutlined } from '@ant-design/icons';
import * as api from '../utils/api.jsx';

export default function Staking() {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [config, setConfig] = useState([]);
  const [configVisible, setConfigVisible] = useState(false);
  const [currentConfig, setCurrentConfig] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchRecords();
    fetchConfig();
  }, [page, pageSize]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await api.getStakeRecords({ page, pageSize });
      setRecords(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch records:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await api.getStakeConfig();
      setConfig(res.data || []);
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  };

  const handleEditConfig = (record) => {
    setCurrentConfig(record);
    form.setFieldsValue(record);
    setConfigVisible(true);
  };

  const handleSaveConfig = async (values) => {
    try {
      await api.updateStakeConfig(currentConfig.id, values);
      message.success('配置更新成功');
      setConfigVisible(false);
      fetchConfig();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      width: 80 
    },
    { 
      title: '用户', 
      dataIndex: 'username',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    { 
      title: '质押金额', 
      dataIndex: 'amount',
      render: (amount) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{amount} USDT</span>
    },
    { 
      title: '周期', 
      dataIndex: 'duration',
      render: (days) => <Tag color="blue">{days}天</Tag>
    },
    { 
      title: '年化收益', 
      dataIndex: 'apy',
      render: (apy) => <span style={{ color: '#52c41a' }}>{apy}%</span>
    },
    { 
      title: '预期收益', 
      dataIndex: 'expectedReward',
      render: (reward) => <span style={{ color: '#1890ff' }}>{reward} USDT</span>
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const colors = { staking: 'blue', completed: 'green', withdrawn: 'orange' };
        const texts = { staking: '质押中', completed: '已完成', withdrawn: '已提取' };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      }
    },
    { 
      title: '开始时间', 
      dataIndex: 'startTime',
      width: 180
    },
    { 
      title: '结束时间', 
      dataIndex: 'endTime',
      width: 180
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>🔒 质押管理</h2>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="总质押金额"
              value={config.reduce((sum, c) => sum + (c.totalStaked || 0), 0)}
              suffix="USDT"
              valueStyle={{ color: '#F59E0B' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="总参与人数"
              value={config.reduce((sum, c) => sum + (c.participants || 0), 0)}
              suffix="人"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="待提取收益"
              value={records.filter(r => r.status === 'completed').reduce((sum, r) => sum + (r.expectedReward || 0), 0)}
              suffix="USDT"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card 
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>⚙️ 质押配置</span>}
        style={{ marginBottom: 16, borderRadius: 12 }}
      >
        <Table
          columns={[
            { title: '周期(天)', dataIndex: 'duration' },
            { title: '年化收益(%)', dataIndex: 'apy', render: (v) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{v}%</span> },
            { title: '最小金额', dataIndex: 'minAmount', render: (v) => `${v} USDT` },
            { title: '最大金额', dataIndex: 'maxAmount', render: (v) => v ? `${v} USDT` : '无限制' },
            { title: '参与人数', dataIndex: 'participants' },
            { title: '总质押额', dataIndex: 'totalStaked', render: (v) => `${v} USDT` },
            {
              title: '操作',
              render: (_, record) => (
                <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditConfig(record)}>
                  编辑
                </Button>
              ),
            },
          ]}
          dataSource={config}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card 
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>📋 质押记录</span>}
        style={{ borderRadius: 12 }}
      >
        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              setPage(page);
              setPageSize(pageSize);
            },
          }}
        />
      </Card>

      <Modal
        title={<span style={{ fontSize: 18 }}>⚙️ 编辑质押配置</span>}
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleSaveConfig} layout="vertical">
          <Form.Item label="周期(天)">
            <InputNumber value={currentConfig?.duration} disabled style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="apy" label="年化收益(%)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} max={100} precision={2} />
          </Form.Item>
          <Form.Item name="minAmount" label="最小金额(USDT)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} precision={2} />
          </Form.Item>
          <Form.Item name="maxAmount" label="最大金额(USDT)">
            <InputNumber style={{ width: '100%' }} min={0} precision={2} />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setConfigVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
