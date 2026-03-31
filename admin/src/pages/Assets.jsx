import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Input, Button, Modal, Form, InputNumber, message, Select } from 'antd';
import { SearchOutlined, EditOutlined, DollarOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

const { Search } = Input;
const { Option } = Select;

export default function Assets() {
  const [loading, setLoading] = useState(true);
  const [assets, setAssets] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState('');
  const [symbolFilter, setSymbolFilter] = useState('');
  const [editVisible, setEditVisible] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchAssets();
  }, [page, pageSize, symbolFilter]);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await api.getAssets({ page, pageSize, search: searchText, symbol: symbolFilter });
      setAssets(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setCurrentAsset(record);
    form.setFieldsValue({ balance: record.balance });
    setEditVisible(true);
  };

  const handleSaveAsset = async (values) => {
    try {
      await api.updateAsset(currentAsset.userId, currentAsset.symbol, values);
      message.success('资产更新成功');
      setEditVisible(false);
      fetchAssets();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const columns = [
    { 
      title: '钱包地址', 
      dataIndex: 'walletAddress',
      width: 200,
      render: (address) => (
        <span 
          style={{ fontSize: 12, fontFamily: 'monospace', color: '#1890ff', cursor: 'pointer' }}
          onClick={() => {
            if (address && address !== '-') {
              navigator.clipboard.writeText(address);
              message.success('已复制');
            }
          }}
        >
          {address ? `${address.slice(0, 8)}...${address.slice(-6)}` : '-'}
        </span>
      )
    },
    { 
      title: '用户昵称', 
      dataIndex: 'username',
      render: (text) => <span style={{ fontWeight: 500 }}>{text || '-'}</span>
    },
    { 
      title: '代币', 
      dataIndex: 'symbol',
      render: (symbol) => {
        const colors = { USDT: '#F59E0B', ARA: '#FF6B35', BNB: '#1890ff', ETH: '#722ed1', BTC: '#F7931A' };
        return (
          <Tag color={colors[symbol] || 'blue'} style={{ fontWeight: 'bold' }}>
            {symbol}
          </Tag>
        );
      }
    },
    { 
      title: '可用余额', 
      dataIndex: 'balance',
      render: (balance) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{balance || '0.00'}</span>
    },
    { 
      title: '冻结余额', 
      dataIndex: 'frozenBalance',
      render: (balance) => <span style={{ color: '#ff4d4f' }}>{balance || '0.00'}</span>
    },
    { 
      title: '质押中', 
      dataIndex: 'stakedBalance',
      render: (balance) => <span style={{ color: '#1890ff' }}>{balance || '0.00'}</span>
    },
    { 
      title: '更新时间', 
      dataIndex: 'updatedAt',
      width: 180
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="link" 
          size="small" 
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        >
          编辑
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>💰 资产管理</h2>
      
      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <Space wrap>
          <Search
            placeholder="搜索钱包地址"
            allowClear
            style={{ width: 300 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={() => { setPage(1); fetchAssets(); }}
            enterButton={<SearchOutlined />}
          />
          <Select 
            style={{ width: 150 }} 
            placeholder="代币筛选" 
            allowClear
            value={symbolFilter}
            onChange={(value) => { setSymbolFilter(value || ''); setPage(1); }}
          >
            <Option value="USDT">USDT</Option>
            <Option value="ARA">ARA</Option>
            <Option value="BNB">BNB</Option>
            <Option value="ETH">ETH</Option>
            <Option value="BTC">BTC</Option>
          </Select>
          <Button type="primary" onClick={() => { setPage(1); fetchAssets(); }} style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
            搜索
          </Button>
        </Space>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={assets}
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
        title={<span style={{ fontSize: 18 }}>💵 编辑资产</span>}
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleSaveAsset} layout="vertical">
          <Form.Item label="用户">
            <Input value={currentAsset?.username} disabled />
          </Form.Item>
          <Form.Item label="代币">
            <Input value={currentAsset?.symbol} disabled />
          </Form.Item>
          <Form.Item name="balance" label="可用余额" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} precision={6} />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setEditVisible(false)}>取消</Button>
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
