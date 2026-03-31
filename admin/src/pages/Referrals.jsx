import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Descriptions, Row, Col, Statistic, Tree, InputNumber, message, Popconfirm, Alert } from 'antd';
import { TeamOutlined, UserOutlined, GiftOutlined, EyeOutlined, SettingOutlined, SaveOutlined, PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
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
  const [configVisible, setConfigVisible] = useState(false);
  const [referralConfig, setReferralConfig] = useState([]);
  const [maxLevel, setMaxLevel] = useState(10);
  const [configLoading, setConfigLoading] = useState(false);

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

  const fetchReferralConfig = async () => {
    setConfigLoading(true);
    try {
      const res = await api.getReferralConfig();
      setReferralConfig(res.data?.config || []);
      setMaxLevel(res.data?.maxLevel || 10);
    } catch (error) {
      console.error('Failed to fetch referral config:', error);
      message.error('获取返佣配置失败');
    } finally {
      setConfigLoading(false);
    }
  };

  const handleViewTree = (record) => {
    const treeData = buildTreeData(record);
    setReferralTree(treeData);
    setTreeVisible(true);
  };

  const handleOpenConfig = () => {
    fetchReferralConfig();
    setConfigVisible(true);
  };

  const handleMaxLevelChange = async (value) => {
    if (value < 1 || value > 20) {
      message.warning('层级数必须在 1-20 之间');
      return;
    }
    
    setMaxLevel(value);
    
    // 自动补全层级配置
    const newConfig = [];
    for (let level = 1; level <= value; level++) {
      const existing = referralConfig.find(c => c.level === level);
      if (existing) {
        newConfig.push(existing);
      } else {
        // 添加默认配置，比例递减
        const defaultRate = Math.max(0.1, 0.1 - (level - 1) * 0.01);
        newConfig.push({
          id: null,
          level: level,
          reward_rate: defaultRate,
          required_direct_count: level,
        });
      }
    }
    setReferralConfig(newConfig);
  };

  const handleConfigChange = (level, field, value) => {
    setReferralConfig(prev => 
      prev.map(item => 
        item.level === level 
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const handleSaveConfig = async () => {
    setConfigLoading(true);
    try {
      // 先更新最大层级
      await api.updateReferralMaxLevel(maxLevel);
      
      // 再逐个更新配置
      for (const config of referralConfig) {
        if (config.id) {
          await api.updateReferralConfig(config.level, {
            reward_rate: config.reward_rate,
            required_direct_count: config.required_direct_count,
          });
        }
      }
      
      message.success('配置保存成功');
      setConfigVisible(false);
    } catch (error) {
      console.error('Failed to save referral config:', error);
      message.error('保存配置失败');
    } finally {
      setConfigLoading(false);
    }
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

  const configColumns = [
    {
      title: '层级',
      dataIndex: 'level',
      width: 80,
      render: (level) => <Tag color="blue">L{level}</Tag>
    },
    {
      title: '返佣比例 (%)',
      dataIndex: 'reward_rate',
      width: 150,
      render: (value, record) => (
        <InputNumber
          min={0}
          max={100}
          step={0.1}
          precision={2}
          value={parseFloat(value) * 100}
          onChange={(v) => handleConfigChange(record.level, 'reward_rate', v / 100)}
          style={{ width: '100%' }}
        />
      )
    },
    {
      title: '所需直推人数',
      dataIndex: 'required_direct_count',
      width: 150,
      render: (value, record) => (
        <InputNumber
          min={1}
          max={100}
          value={value}
          onChange={(v) => handleConfigChange(record.level, 'required_direct_count', v)}
          style={{ width: '100%' }}
        />
      )
    },
    {
      title: '说明',
      render: (_, record) => (
        <span style={{ color: '#666' }}>
          直推 {record.required_direct_count} 人解锁，奖励质押金额的 {(parseFloat(record.reward_rate) * 100).toFixed(1)}%
        </span>
      )
    },
  ];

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
      title: '直推人数', 
      dataIndex: 'directCount',
      render: (count) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{count || 0}</span>
    },
    { 
      title: '解锁层级', 
      dataIndex: 'unlockedLevel',
      render: (level) => {
        if (!level || level === 0) return <Tag color="default">未解锁</Tag>;
        const colors = ['gold', 'orange', 'green', 'cyan', 'blue', 'purple', 'magenta', 'red', 'volcano', 'geekblue'];
        return <Tag color={colors[Math.min(level - 1, 9)]}>L1-L{level}</Tag>;
      }
    },
    { 
      title: '团队人数', 
      dataIndex: 'teamCount',
      render: (count) => <span style={{ color: '#52c41a' }}>{count || 0}</span>
    },
    { 
      title: '累计奖励 (GPU)', 
      dataIndex: 'totalReward',
      render: (reward) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{reward || '0.00000000'}</span>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>👥 推广体系管理</h2>
        <Button 
          type="primary" 
          icon={<SettingOutlined />}
          onClick={handleOpenConfig}
        >
          返佣配置
        </Button>
      </div>
      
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
              suffix="GPU"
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
              <Tag color="gold">{stats.topPromoters?.[0]?.directCount || 0} 人</Tag>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🥈</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                {stats.topPromoters?.[1]?.username || '-'}
              </div>
              <Tag color="silver">{stats.topPromoters?.[1]?.directCount || 0} 人</Tag>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🥉</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                {stats.topPromoters?.[2]?.username || '-'}
              </div>
              <Tag color="orange">{stats.topPromoters?.[2]?.directCount || 0} 人</Tag>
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

      {/* 推广树弹窗 */}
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

      {/* 返佣配置弹窗 */}
      <Modal
        title={<span style={{ fontSize: 18 }}>⚙️ 返佣配置</span>}
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setConfigVisible(false)}>
            取消
          </Button>,
          <Button 
            key="save" 
            type="primary" 
            icon={<SaveOutlined />}
            loading={configLoading}
            onClick={handleSaveConfig}
          >
            保存配置
          </Button>,
        ]}
        width={800}
      >
        <Alert
          message="配置说明"
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>层级数</strong>：设置最大返佣层级（1-20层）</li>
              <li><strong>返佣比例</strong>：用户质押时，上级获得的GPU奖励比例（如 10% = 质押金额 × 0.1）</li>
              <li><strong>所需直推人数</strong>：解锁该层级所需的直推人数</li>
              <li><strong>示例</strong>：直推3人，解锁L1-L3，可获得1-3层的返佣奖励</li>
            </ul>
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <div style={{ marginBottom: 16, padding: 16, background: '#fafafa', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontWeight: 'bold' }}>最大层级数：</span>
          <InputNumber
            min={1}
            max={20}
            value={maxLevel}
            onChange={handleMaxLevelChange}
            style={{ width: 100 }}
          />
          <span style={{ color: '#999' }}>(1-20层，修改后自动增删层级配置)</span>
        </div>

        <Table
          columns={configColumns}
          dataSource={referralConfig}
          rowKey="level"
          pagination={false}
          size="small"
          scroll={{ y: 400 }}
        />
      </Modal>
    </div>
  );
}
