import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Descriptions, message, Popconfirm, Tabs, Input, Select, Alert } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, SearchOutlined, WarningOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

export default function C2C() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [buyOrders, setBuyOrders] = useState([]);
  const [appealOrders, setAppealOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [appealTotal, setAppealTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [activeTab, setActiveTab] = useState('sell');

  useEffect(() => {
    if (activeTab === 'sell') {
      fetchOrders();
    } else if (activeTab === 'buy') {
      fetchBuyOrders();
    } else if (activeTab === 'appeal') {
      fetchAppealOrders();
    }
  }, [activeTab, page, pageSize, statusFilter]);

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
    setLoading(true);
    try {
      const res = await api.getBuyOrders({ page, pageSize });
      setBuyOrders(res.data?.list || []);
    } catch (error) {
      console.error('Failed to fetch buy orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppealOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getAppealOrders({ page, pageSize });
      setAppealOrders(res.data?.orders || []);
      setAppealTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch appeal orders:', error);
    } finally {
      setLoading(false);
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

  // 处理申诉订单
  const handleAppeal = async (orderId, action) => {
    try {
      await api.handleAppeal(orderId, action);
      message.success(action === 'release' ? '已放行，代币已转给买家' : '申诉已取消，订单恢复正常');
      fetchAppealOrders();
      setDetailVisible(false);
    } catch (error) {
      message.error(error.message || '操作失败');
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

  // 申诉订单列
  const appealColumns = [
    { 
      title: '订单ID', 
      dataIndex: 'id', 
      width: 120 
    },
    { 
      title: '买家', 
      dataIndex: 'buyer',
      render: (buyer) => <span>{buyer?.nickname || buyer?.phone || buyer?.id?.slice(0, 8)}</span>
    },
    { 
      title: '卖家', 
      dataIndex: 'seller',
      render: (seller) => <span>{seller?.nickname || seller?.phone || seller?.id?.slice(0, 8)}</span>
    },
    { 
      title: '代币', 
      dataIndex: 'token_symbol',
      render: (token) => <Tag color="orange">{token}</Tag>
    },
    { 
      title: '数量', 
      dataIndex: 'amount',
      render: (amount) => <span style={{ fontWeight: 'bold' }}>{amount}</span>
    },
    { 
      title: '总额', 
      dataIndex: 'total_price',
      render: (price) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>¥{price}</span>
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: () => <Tag color="red" icon={<WarningOutlined />}>申诉中</Tag>
    },
    { 
      title: '更新时间', 
      dataIndex: 'updated_at',
      width: 180,
      render: (time) => new Date(time).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Popconfirm
            title="放行后将把代币转给买家，确定放行?"
            onConfirm={() => handleAppeal(record.id, 'release')}
            okText="确定放行"
            cancelText="取消"
          >
            <Button type="link" size="small" style={{ color: '#52c41a' }}>放行</Button>
          </Popconfirm>
          <Popconfirm
            title="取消申诉后订单将恢复正常状态，确定取消?"
            onConfirm={() => handleAppeal(record.id, 'cancel')}
            okText="确定取消"
            cancelText="返回"
          >
            <Button type="link" size="small" danger>取消申诉</Button>
          </Popconfirm>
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
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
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
          <TabPane 
            tab={<span><WarningOutlined style={{ color: '#EF4444' }} /> 申诉订单</span>} 
            key="appeal"
          >
            {appealTotal > 0 && (
              <Alert 
                message={`当前有 ${appealTotal} 个申诉订单待处理`} 
                type="warning" 
                showIcon 
                style={{ marginBottom: 16 }}
              />
            )}
            <Table
              columns={appealColumns}
              dataSource={appealOrders}
              rowKey="id"
              loading={loading}
              pagination={{
                current: page,
                pageSize: pageSize,
                total: appealTotal,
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
        </Tabs>
      </Card>

      <Modal
        title={<span style={{ fontSize: 18 }}>📋 订单详情</span>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={
          currentOrder?.status === 'appealing' ? [
            <Button key="cancel" onClick={() => setDetailVisible(false)}>关闭</Button>,
            <Popconfirm
              key="cancelAppeal"
              title="取消申诉后订单将恢复正常状态，确定取消?"
              onConfirm={() => handleAppeal(currentOrder.id, 'cancel')}
              okText="确定取消"
              cancelText="返回"
            >
              <Button danger>取消申诉</Button>
            </Popconfirm>,
            <Popconfirm
              key="release"
              title="放行后将把代币转给买家，确定放行?"
              onConfirm={() => handleAppeal(currentOrder.id, 'release')}
              okText="确定放行"
              cancelText="取消"
            >
              <Button type="primary" style={{ background: '#52c41a', borderColor: '#52c41a' }}>放行</Button>
            </Popconfirm>,
          ] : [
            <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>
          ]
        }
        width={700}
      >
        {currentOrder && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="订单ID">{currentOrder.id}</Descriptions.Item>
            <Descriptions.Item label="类型">
              <Tag color={currentOrder.seller ? 'blue' : 'green'}>
                {currentOrder.seller ? 'C2C交易' : '购买'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="买家">
              {currentOrder.buyer?.nickname || currentOrder.buyer?.phone || currentOrder.buyerName || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="卖家">
              {currentOrder.seller?.nickname || currentOrder.seller?.phone || currentOrder.sellerName || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="代币">{currentOrder.token_symbol || currentOrder.token}</Descriptions.Item>
            <Descriptions.Item label="数量">{currentOrder.amount}</Descriptions.Item>
            <Descriptions.Item label="单价">{currentOrder.price} CNY</Descriptions.Item>
            <Descriptions.Item label="总额">
              <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{currentOrder.total_price || currentOrder.totalPrice} CNY</span>
            </Descriptions.Item>
            <Descriptions.Item label="状态" span={2}>
              {currentOrder.status === 'appealing' ? (
                <Tag color="red" icon={<WarningOutlined />}>申诉中</Tag>
              ) : (
                <Tag color="blue">{currentOrder.status}</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间" span={2}>
              {new Date(currentOrder.created_at || currentOrder.createdAt).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
