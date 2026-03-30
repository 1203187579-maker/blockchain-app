import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Form, InputNumber, message, Row, Col, Statistic, Input, Result } from 'antd';
import { LineChartOutlined, EditOutlined, RiseOutlined, FallOutlined, ReloadOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

export default function Prices() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [prices, setPrices] = useState([]);
  const [editVisible, setEditVisible] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getTokenPrices();
      if (res && res.data) {
        setPrices(res.data);
      } else {
        setPrices([]);
      }
    } catch (err) {
      console.error('Failed to fetch prices:', err);
      setError(err.message || '获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <Result
        status="error"
        title="加载失败"
        subTitle={error}
        extra={
          <Button type="primary" icon={<ReloadOutlined />} onClick={fetchPrices}>
            重试
          </Button>
        }
      />
    );
  }

  const handleEdit = (record) => {
    setCurrentPrice(record);
    form.setFieldsValue({
      price: record.price,
      change24h: record.change24h,
    });
    setEditVisible(true);
  };

  const handleSave = async (values) => {
    try {
      await api.updateTokenPrice(currentPrice.symbol, values);
      message.success('价格更新成功');
      setEditVisible(false);
      fetchPrices();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const columns = [
    { 
      title: '代币', 
      dataIndex: 'symbol',
      render: (symbol) => (
        <Space>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: symbol === 'USDT' ? '#26A17B' : symbol === 'BNB' ? '#F0B90B' : '#F7931A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold'
          }}>
            {symbol.slice(0, 2)}
          </div>
          <span style={{ fontWeight: 'bold' }}>{symbol}</span>
        </Space>
      )
    },
    { 
      title: '名称', 
      dataIndex: 'name',
    },
    { 
      title: '当前价格', 
      dataIndex: 'price',
      render: (price) => <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 16 }}>${price}</span>
    },
    { 
      title: '24h涨跌', 
      dataIndex: 'change24h',
      render: (change) => (
        <Space>
          {change > 0 ? <RiseOutlined style={{ color: '#52c41a' }} /> : <FallOutlined style={{ color: '#ff4d4f' }} />}
          <span style={{ color: change > 0 ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
            {change > 0 ? '+' : ''}{change}%
          </span>
        </Space>
      )
    },
    { 
      title: '24h最高', 
      dataIndex: 'high24h',
      render: (price) => <span>${price || '-'}</span>
    },
    { 
      title: '24h最低', 
      dataIndex: 'low24h',
      render: (price) => <span>${price || '-'}</span>
    },
    { 
      title: '24h成交额', 
      dataIndex: 'volume24h',
      render: (vol) => <span>${vol ? `${(vol / 1000000).toFixed(2)}M` : '-'}</span>
    },
    { 
      title: '市值', 
      dataIndex: 'marketCap',
      render: (cap) => <span>${cap ? `${(cap / 1000000000).toFixed(2)}B` : '-'}</span>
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
      <h2 style={{ marginBottom: 24 }}>📈 价格管理</h2>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {prices.slice(0, 4).map((token, index) => (
          <Col xs={24} sm={6} key={index}>
            <Card style={{ borderRadius: 12 }} hoverable>
              <Statistic
                title={
                  <Space>
                    <div style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: token.symbol === 'USDT' ? '#26A17B' : token.symbol === 'BNB' ? '#F0B90B' : '#F7931A',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: 10
                    }}>
                      {token.symbol.slice(0, 2)}
                    </div>
                    {token.symbol}
                  </Space>
                }
                value={token.price}
                prefix="$"
                precision={2}
                valueStyle={{ color: '#F59E0B', fontWeight: 'bold' }}
                suffix={
                  <span style={{ 
                    fontSize: 14, 
                    color: token.change24h > 0 ? '#52c41a' : '#ff4d4f',
                    marginLeft: 8
                  }}>
                    {token.change24h > 0 ? '+' : ''}{token.change24h}%
                  </span>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={prices}
          rowKey="symbol"
          loading={loading}
          pagination={false}
        />
      </Card>

      <Modal
        title={<span style={{ fontSize: 18 }}>💵 编辑价格</span>}
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleSave} layout="vertical">
          <Form.Item label="代币">
            <Input value={currentPrice?.symbol} disabled />
          </Form.Item>
          <Form.Item name="price" label="当前价格($)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} precision={8} />
          </Form.Item>
          <Form.Item name="change24h" label="24h涨跌(%)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} precision={2} />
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
