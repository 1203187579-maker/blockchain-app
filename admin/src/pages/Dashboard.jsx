import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Spin, Progress } from 'antd';
import {
  UserOutlined,
  WalletOutlined,
  DollarOutlined,
  SwapOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  RiseOutlined,
  FallOutlined,
  LockOutlined,
} from '@ant-design/icons';
import * as api from '../utils/api';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.getDashboardStats();
      setStats(res.data || {});
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  const statCards = [
    { title: '总用户数', value: stats.totalUsers || 0, icon: <UserOutlined />, color: '#1890ff' },
    { title: '活跃用户', value: stats.activeUsers || 0, icon: <TeamOutlined />, color: '#52c41a' },
    { title: '钱包总量', value: stats.totalWallets || 0, icon: <WalletOutlined />, color: '#722ed1' },
    { title: '总资产(USDT)', value: stats.totalAssets || 0, icon: <DollarOutlined />, color: '#F59E0B' },
    { title: '质押总额(USDT)', value: stats.totalStaked || 0, icon: <LockOutlined />, color: '#13c2c2' },
    { title: 'C2C订单数', value: stats.c2cOrders || 0, icon: <SwapOutlined />, color: '#eb2f96' },
    { title: '待审KYC', value: stats.pendingKYC || 0, icon: <SafetyCertificateOutlined />, color: '#fa8c16' },
    { title: '推广人数', value: stats.referrals || 0, icon: <TeamOutlined />, color: '#2f54eb' },
  ];

  const recentUsers = stats.recentUsers || [];
  const recentOrders = stats.recentOrders || [];

  const userColumns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username' },
    { title: '邮箱', dataIndex: 'email' },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '禁用'}
        </Tag>
      )
    },
    { title: '注册时间', dataIndex: 'createdAt', width: 180 },
  ];

  const orderColumns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '类型', dataIndex: 'type', render: (v) => v === 'buy' ? '购买' : '出售' },
    { title: '代币', dataIndex: 'token' },
    { title: '数量', dataIndex: 'amount' },
    { title: '单价', dataIndex: 'price' },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const colors = { pending: 'orange', completed: 'green', cancelled: 'red' };
        const texts = { pending: '待处理', completed: '已完成', cancelled: '已取消' };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      }
    },
    { title: '时间', dataIndex: 'createdAt', width: 180 },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>📊 数据概览</h2>
      
      <Row gutter={[16, 16]}>
        {statCards.map((card, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card hoverable style={{ borderRadius: 12 }}>
              <Statistic
                title={card.title}
                value={card.value}
                valueStyle={{ color: card.color, fontWeight: 'bold' }}
                prefix={<span style={{ fontSize: 20, marginRight: 8 }}>{card.icon}</span>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card 
            title={<span style={{ fontSize: 16, fontWeight: 600 }}>👥 最近注册用户</span>}
            style={{ borderRadius: 12 }}
          >
            <Table
              columns={userColumns}
              dataSource={recentUsers}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title={<span style={{ fontSize: 16, fontWeight: 600 }}>💱 最近C2C订单</span>}
            style={{ borderRadius: 12 }}
          >
            <Table
              columns={orderColumns}
              dataSource={recentOrders}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ fontSize: 16, fontWeight: 600 }}>📈 质押分布</span>}
            style={{ borderRadius: 12 }}
          >
            <div style={{ padding: 20 }}>
              {[
                { name: '30天期', percent: 45, color: '#F59E0B' },
                { name: '60天期', percent: 30, color: '#1890ff' },
                { name: '90天期', percent: 25, color: '#52c41a' },
              ].map((item, index) => (
                <div key={index} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>{item.name}</span>
                    <span style={{ fontWeight: 'bold' }}>{item.percent}%</span>
                  </div>
                  <Progress percent={item.percent} strokeColor={item.color} showInfo={false} />
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ fontSize: 16, fontWeight: 600 }}>🏷️ 代币价格</span>}
            style={{ borderRadius: 12 }}
          >
            <div style={{ padding: 20 }}>
              {[
                { symbol: 'BTC', price: '$98,543.21', change: '+2.34%', up: true },
                { symbol: 'ETH', price: '$3,456.78', change: '+1.56%', up: true },
                { symbol: 'USDT', price: '$1.00', change: '0.00%', up: false },
                { symbol: 'BNB', price: '$612.34', change: '-0.45%', up: false },
              ].map((token, index) => (
                <div 
                  key={index} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: index < 3 ? '1px solid #f0f0f0' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: '50%', 
                      background: '#f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      color: '#666'
                    }}>
                      {token.symbol.slice(0, 2)}
                    </span>
                    <span style={{ fontWeight: 'bold' }}>{token.symbol}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold' }}>{token.price}</div>
                    <div style={{ 
                      fontSize: 12, 
                      color: token.up ? '#52c41a' : '#ff4d4f',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 4
                    }}>
                      {token.up ? <RiseOutlined /> : <FallOutlined />}
                      {token.change}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ fontSize: 16, fontWeight: 600 }}>⏰ 系统状态</span>}
            style={{ borderRadius: 12 }}
          >
            <div style={{ padding: 20 }}>
              {[
                { name: 'API服务', status: 'online', color: 'green' },
                { name: '数据库连接', status: 'online', color: 'green' },
                { name: 'Redis缓存', status: 'online', color: 'green' },
                { name: '区块链节点', status: 'online', color: 'green' },
              ].map((item, index) => (
                <div 
                  key={index} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: index < 3 ? '1px solid #f0f0f0' : 'none'
                  }}
                >
                  <span>{item.name}</span>
                  <Tag color={item.color}>
                    {item.status === 'online' ? '在线' : '离线'}
                  </Tag>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
