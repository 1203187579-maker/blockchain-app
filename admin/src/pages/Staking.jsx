import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Form, InputNumber, message, Row, Col, Statistic, Tooltip, Alert, Divider } from 'antd';
import { LockOutlined, EditOutlined, InfoCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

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
    // 将日利率从小数转为百分比显示 (0.006 -> 0.6)
    form.setFieldsValue({
      ...record,
      daily_rate: record.daily_rate ? (record.daily_rate * 100) : 0,
    });
    setConfigVisible(true);
  };

  const handleSaveConfig = async (values) => {
    try {
      // 将日利率从百分比转为小数保存 (0.6 -> 0.006)
      const dataToSave = {
        daily_rate: values.daily_rate / 100,
        minAmount: values.minAmount,
      };
      await api.updateStakeConfig(currentConfig.id, dataToSave);
      message.success('配置更新成功');
      setConfigVisible(false);
      fetchConfig();
    } catch (error) {
      message.error('更新失败');
    }
  };

  // 计算统计数据
  const stats = {
    totalStaking: records.filter(r => r.status === 'staking').reduce((sum, r) => sum + parseFloat(r.amount || 0), 0),
    stakingCount: records.filter(r => r.status === 'staking').length,
    completedRewards: records.filter(r => r.status === 'completed').reduce((sum, r) => sum + parseFloat(r.expectedReward || 0), 0),
    completedCount: records.filter(r => r.status === 'completed').length,
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      width: 100,
      render: (id) => <span style={{ fontSize: 12, color: '#666' }}>{id?.slice(0, 12)}...</span>
    },
    { 
      title: '用户', 
      dataIndex: 'username',
      render: (text) => <span style={{ fontWeight: 500 }}>{text || '未知用户'}</span>
    },
    { 
      title: '质押金额', 
      dataIndex: 'amount',
      render: (amount) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{parseFloat(amount || 0).toFixed(2)} USDT</span>
    },
    { 
      title: '质押周期', 
      dataIndex: 'duration',
      render: (days) => <Tag color="blue">{days}天</Tag>
    },
    { 
      title: '年化收益', 
      dataIndex: 'apy',
      render: (apy) => <span style={{ color: '#52c41a' }}>{parseFloat(apy || 0).toFixed(1)}%</span>
    },
    { 
      title: '预期收益', 
      dataIndex: 'expectedReward',
      render: (reward) => <span style={{ color: '#1890ff' }}>{parseFloat(reward || 0).toFixed(2)} USDT</span>
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const config = {
          staking: { color: 'blue', text: '质押中', tip: '用户资产已锁定，正在计息' },
          completed: { color: 'green', text: '已完成', tip: '质押到期，收益已结算，待用户提取' },
          withdrawn: { color: 'orange', text: '已提取', tip: '用户已提取本金和收益' }
        };
        const { color, text, tip } = config[status] || { color: 'default', text: status };
        return (
          <Tooltip title={tip}>
            <Tag color={color}>{text}</Tag>
          </Tooltip>
        );
      }
    },
    { 
      title: '开始时间', 
      dataIndex: 'startTime',
      width: 160,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    { 
      title: '结束时间', 
      dataIndex: 'endTime',
      width: 160,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>🔒 质押管理</h2>
      
      {/* 说明卡片 */}
      <Alert
        message="质押管理说明"
        description={
          <div>
            <p><strong>灵活质押收益规则：</strong>每10天循环递增</p>
            <p style={{ color: '#10B981' }}>第1天 0.6% → 第2天 0.7% → ... → 第10天 1.5% → 第11天重新从0.6%开始</p>
            <p style={{ marginTop: 12 }}><strong>定期质押：</strong>固定日利率，到期自动结算</p>
            <p><strong>质押记录状态说明：</strong></p>
            <ul style={{ margin: '8px 0', paddingLeft: 20 }}>
              <li><Tag color="blue">质押中</Tag> - 用户资产已锁定，正在计息</li>
              <li><Tag color="green">已完成</Tag> - 质押到期，收益已结算，待用户提取</li>
              <li><Tag color="orange">已提取</Tag> - 用户已提取本金和收益</li>
            </ul>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: 24, borderRadius: 12 }}
      />

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<span>质押中金额 <Tooltip title="当前正在质押中的总金额"><InfoCircleOutlined /></Tooltip></span>}
              value={stats.totalStaking}
              precision={2}
              suffix="USDT"
              valueStyle={{ color: '#F59E0B' }}
            />
            <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
              {stats.stakingCount} 笔订单
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<span>待提取收益 <Tooltip title="已完成质押但未提取的收益"><InfoCircleOutlined /></Tooltip></span>}
              value={stats.completedRewards}
              precision={2}
              suffix="USDT"
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
              {stats.completedCount} 笔待提取
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="质押产品数"
              value={config.length}
              suffix="个"
              valueStyle={{ color: '#1890ff' }}
            />
            <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
              {config.reduce((sum, c) => sum + (c.participants || 0), 0)} 人参与
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="总质押订单"
              value={total}
              suffix="笔"
              valueStyle={{ color: '#722ed1' }}
            />
            <div style={{ marginTop: 8 }}>
              <Button size="small" icon={<ReloadOutlined />} onClick={() => { fetchRecords(); fetchConfig(); }}>
                刷新
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 质押配置 */}
      <Card 
        title={
          <span style={{ fontSize: 16, fontWeight: 600 }}>
            ⚙️ 质押产品配置 
            <Tooltip title="配置不同的质押周期和收益率，用户可选择参与">
              <InfoCircleOutlined style={{ marginLeft: 8, fontSize: 14, color: '#999' }} />
            </Tooltip>
          </span>
        }
        style={{ marginBottom: 16, borderRadius: 12 }}
      >
        <Table
          columns={[
            { 
              title: '质押类型', 
              dataIndex: 'stake_type',
              render: (type) => {
                const types = {
                  'flexible': '灵活质押',
                  'fixed_180': '180天定期',
                  'fixed_360': '360天定期',
                };
                return <span style={{ fontWeight: 'bold' }}>{types[type] || type}</span>;
              }
            },
            { 
              title: '周期', 
              dataIndex: 'duration',
              render: (days) => days === 0 ? <Tag color="purple">灵活</Tag> : <Tag color="blue">{days}天</Tag>
            },
            { 
              title: '日利率', 
              dataIndex: 'daily_rate', 
              render: (v, record) => {
                if (record.stake_type === 'flexible') {
                  return (
                    <Tooltip title="每10天循环：第1天0.6% → 第10天1.5%">
                      <span style={{ color: '#10B981', fontWeight: 'bold', fontSize: 16 }}>
                        0.6%~1.5%
                        <InfoCircleOutlined style={{ marginLeft: 4, fontSize: 12, color: '#999' }} />
                      </span>
                    </Tooltip>
                  );
                }
                return <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 16 }}>{(v * 100).toFixed(2)}%</span>;
              }
            },
            { 
              title: '最小金额', 
              dataIndex: 'minAmount', 
              render: (v) => `${v} USDT` 
            },
            { 
              title: '参与人数', 
              dataIndex: 'participants',
              render: (v) => <span style={{ color: '#1890ff' }}>{v} 人</span>
            },
            { 
              title: '总质押额', 
              dataIndex: 'totalStaked', 
              render: (v) => <span style={{ fontWeight: 'bold' }}>{parseFloat(v).toFixed(2)} USDT</span> 
            },
            {
              title: '操作',
              render: (_, record) => (
                <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditConfig(record)}>
                  编辑
                </Button>
              ),
            },
          ]}
          dataSource={config}
          rowKey="id"
          pagination={false}
          size="middle"
        />
      </Card>

      {/* 质押记录 */}
      <Card 
        title={
          <span style={{ fontSize: 16, fontWeight: 600 }}>
            📋 用户质押记录 
            <Tooltip title="查看所有用户的质押订单详情">
              <InfoCircleOutlined style={{ marginLeft: 8, fontSize: 14, color: '#999' }} />
            </Tooltip>
          </span>
        }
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

      {/* 编辑配置弹窗 */}
      <Modal
        title={<span style={{ fontSize: 18 }}>⚙️ 编辑质押配置</span>}
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        footer={null}
      >
        <Alert
          message="修改配置后，新质押的用户将按新规则执行"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form form={form} onFinish={handleSaveConfig} layout="vertical">
          <Form.Item label="质押类型">
            <InputNumber value={currentConfig?.stake_type} disabled style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="周期(天)">
            <InputNumber value={currentConfig?.duration === 0 ? '灵活' : currentConfig?.duration} disabled style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item 
            name="daily_rate" 
            label="日利率(%)" 
            rules={[{ required: true, message: '请输入日利率' }]}
            extra="例如：输入 0.6 表示日利率 0.6%"
            initialValue={currentConfig?.daily_rate ? (currentConfig.daily_rate * 100) : 0}
          >
            <InputNumber style={{ width: '100%' }} min={0} max={100} precision={2} />
          </Form.Item>
          <Form.Item 
            name="minAmount" 
            label="最小质押金额(USDT)" 
            rules={[{ required: true, message: '请输入最小金额' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} precision={2} />
          </Form.Item>
          <Divider />
          <Form.Item style={{ marginBottom: 0 }}>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setConfigVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
                保存配置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
