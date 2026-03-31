import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Descriptions, Row, Col, Statistic, Tree } from 'antd';
import { TeamOutlined, UserOutlined, GiftOutlined, EyeOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

export default function Referrals() {
  const [loading, setLoading] = useState(true);
  const [referrals, setReferrals] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [stats, setStats] = useState({});
  const [treeVisible, setTreeVisible] = useState(false);
  const [referralTree, setReferralTree] = useState([]);

  useEffect(() => {
    fetchReferralStats();
  }, [page, pageSize]);

  const fetchReferralStats = async () => {
    setLoading(true);
    try {
      const res = await api.getReferralStats({ page, pageSize });
      setReferrals(res.data?.list || []);
      setTotal(res.data?.total || 0);
      setStats(res.data?.stats || {});
    } catch (error) {
      console.error('Failed to fetch referral stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTree = (record) => {
    // 构建推广树数据
    const treeData = buildTreeData(record);
    setReferralTree(treeData);
    setTreeVisible(true);
  };

  const buildTreeData = (user) => {
    if (!user.referrals || user.referrals.length === 0) {
      return [];
    }
    return user.referrals.map(ref => ({
      title: `${ref.username} (Level ${ref.level})`,
      key: ref.id,
      icon: <UserOutlined />,
      children: buildTreeData(ref),
    }));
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
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    { 
      title: '推荐码', 
      dataIndex: 'referralCode',
      render: (code) => <Tag color="blue">{code}</Tag>
    },
    { 
      title: '一级下线', 
      dataIndex: 'level1Count',
      render: (count) => <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{count || 0}</span>
    },
    { 
      title: '二级下线', 
      dataIndex: 'level2Count',
      render: (count) => <span style={{ color: '#52c41a' }}>{count || 0}</span>
    },
    { 
      title: '三级下线', 
      dataIndex: 'level3Count',
      render: (count) => <span style={{ color: '#fa8c16' }}>{count || 0}</span>
    },
    { 
      title: '总推广人数', 
      dataIndex: 'totalReferrals',
      render: (count) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{count || 0}</span>
    },
    { 
      title: '推广奖励', 
      dataIndex: 'totalReward',
      render: (reward) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{reward || '0.00'} USDT</span>
    },
    { 
      title: '注册时间', 
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="link" 
          size="small" 
          icon={<EyeOutlined />}
          onClick={() => handleViewTree(record)}
        >
          查看推广树
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>👥 推广体系管理</h2>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="推广用户总数"
              value={stats.totalPromoters || 0}
              valueStyle={{ color: '#1890ff' }}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="总推广人数"
              value={stats.totalReferrals || 0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="发放奖励总额"
              value={stats.totalRewards || 0}
              suffix="USDT"
              valueStyle={{ color: '#F59E0B' }}
              prefix={<GiftOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="平均推广人数"
              value={stats.avgReferrals || 0}
              suffix="人/推广者"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card 
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>📊 推广排行</span>}
        style={{ marginBottom: 16, borderRadius: 12 }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🥇</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                {stats.topPromoters?.[0]?.username || '-'}
              </div>
              <Tag color="gold">{stats.topPromoters?.[0]?.totalReferrals || 0} 人</Tag>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🥈</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                {stats.topPromoters?.[1]?.username || '-'}
              </div>
              <Tag color="silver">{stats.topPromoters?.[1]?.totalReferrals || 0} 人</Tag>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🥉</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                {stats.topPromoters?.[2]?.username || '-'}
              </div>
              <Tag color="orange">{stats.topPromoters?.[2]?.totalReferrals || 0} 人</Tag>
            </div>
          </Col>
        </Row>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={referrals}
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
        title={<span style={{ fontSize: 18 }}>🌳 推广树</span>}
        open={treeVisible}
        onCancel={() => setTreeVisible(false)}
        footer={[
          <Button key="close" onClick={() => setTreeVisible(false)}>
            关闭
          </Button>
        ]}
        width={600}
      >
        {referralTree.length > 0 ? (
          <Tree
            showIcon
            defaultExpandAll
            treeData={referralTree}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            暂无下线用户
          </div>
        )}
      </Modal>
    </div>
  );
}
