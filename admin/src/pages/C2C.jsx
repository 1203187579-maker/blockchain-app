import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Descriptions, message, Popconfirm, Tabs, Input, Select } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons';
import * as api from '../utils/api.jsx';

const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

export default function C2C() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [buyOrders, setBuyOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
    fetchBuyOrders();
  }, [page, pageSize, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getC2COrders({ page, pageSize, status: statusFilter, search: searchText });
      setOrders(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBuyOrders = async () => {
    try {
      const res = await api.getBuyOrders({ page, pageSize });
      setBuyOrders(res.data?.list || []);
    } catch (error) {
      console.error('Failed to fetch buy orders:', error);
    }
  };

  const handleViewDetail = (record) => {
    setCurrentOrder(record);
    setDetailVisible(true);
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.updateOrderStatus(id, status);
      message.success('状态更新成功');
      fetchOrders();
      fetchBuyOrders();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const orderColumns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      width: 80 
    },
    { 
      title: '卖家', 
      dataIndex: 'sellerName',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    { 
      title: '代币', 
      dataIndex: 'token',
      render: (token) => <Tag color="orange">{token}</Tag>
    },
    { 
      title: '数量', 
      dataIndex: 'amount',
      render: (amount) => <span style={{ fontWeight: 'bold' }}>{amount}</span>
    },
    { 
      title: '单价', 
      dataIndex: 'price',
      render: (price) => <span style={{ color: '#F59E0B' }}>{price} CNY</span>
    },
    { 
      title: '总额', 
      dataIndex: 'totalPrice',
      render: (price) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{price} CNY</span>
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const colors = { pending: 'orange', active: 'blue', completed: 'green', cancelled: 'red' };
        const texts = { pending: '待激活', active: '进行中', completed: '已完成', cancelled: '已取消' };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      }
    },
    { 
      title: '创建时间', 
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Popconfirm
                title="确定激活该订单?"
                onConfirm={() => handleUpdateStatus(record.id, 'active')}
              >
                <Button type="link" size="small" style={{ color: '#52c41a' }}>激活</Button>
              </Popconfirm>
              <Popconfirm
                title="确定取消该订单?"
                onConfirm={() => handleUpdateStatus(record.id, 'cancelled')}
              >
                <Button type="link" size="small" danger>取消</Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  const buyOrderColumns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: '买家', dataIndex: 'buyerName' },
    { title: '订单ID', dataIndex: 'orderId' },
    { title: '数量', dataIndex: 'amount' },
    { title: '总价', dataIndex: 'totalPrice', render: (v) => `${v} CNY` },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const colors = { pending: 'orange', paid: 'blue', completed: 'green', cancelled: 'red' };
        const texts = { pending: '待付款', paid: '已付款', completed: '已完成', cancelled: '已取消' };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      }
    },
    { title: '创建时间', dataIndex: 'createdAt', width: 180 },
    {
      title: '操作',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === 'paid' && (
            <Popconfirm
              title="确认该订单已完成?"
              onConfirm={() => handleUpdateStatus(record.orderId, 'completed')}
            >
              <Button type="link" size="small" style={{ color: '#52c41a' }}>确认完成</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>💱 C2C交易管理</h2>
      
      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <Space wrap>
          <Search
            placeholder="搜索用户名"
            allowClear
            style={{ width: 250 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={() => { setPage(1); fetchOrders(); }}
          />
          <Select
            style={{ width: 150 }}
            placeholder="状态筛选"
            allowClear
            value={statusFilter}
            onChange={(value) => { setStatusFilter(value); setPage(1); }}
          >
            <Option value="pending">待激活</Option>
            <Option value="active">进行中</Option>
            <Option value="completed">已完成</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
          <Button type="primary" onClick={() => { setPage(1); fetchOrders(); }} style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
            搜索
          </Button>
        </Space>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Tabs defaultActiveKey="sell">
          <TabPane tab="出售订单" key="sell">
            <Table
              columns={orderColumns}
              dataSource={orders}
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
          </TabPane>
          <TabPane tab="购买订单" key="buy">
            <Table
              columns={buyOrderColumns}
              dataSource={buyOrders}
              rowKey="id"
              loading={loading}
              pagination={{
                current: page,
                pageSize: pageSize,
                showSizeChanger: true,
                showQuickJumper: true,
                onChange: (page, pageSize) => {
                  setPage(page);
                  setPageSize(pageSize);
                },
              }}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title={<span style={{ fontSize: 18 }}>📋 订单详情</span>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>
        ]}
        width={700}
      >
        {currentOrder && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="订单ID">{currentOrder.id}</Descriptions.Item>
            <Descriptions.Item label="类型">
              <Tag color={currentOrder.sellerName ? 'blue' : 'green'}>
                {currentOrder.sellerName ? '出售' : '购买'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="卖家">{currentOrder.sellerName || '-'}</Descriptions.Item>
            <Descriptions.Item label="买家">{currentOrder.buyerName || '-'}</Descriptions.Item>
            <Descriptions.Item label="代币">{currentOrder.token}</Descriptions.Item>
            <Descriptions.Item label="数量">{currentOrder.amount}</Descriptions.Item>
            <Descriptions.Item label="单价">{currentOrder.price} CNY</Descriptions.Item>
            <Descriptions.Item label="总额">
              <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{currentOrder.totalPrice} CNY</span>
            </Descriptions.Item>
            <Descriptions.Item label="状态" span={2}>
              <Tag color="blue">{currentOrder.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间" span={2}>{currentOrder.createdAt}</Descriptions.Item>
            <Descriptions.Item label="支付方式" span={2}>
              {currentOrder.paymentMethods?.join(', ') || '银行转账'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
