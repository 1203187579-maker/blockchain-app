import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Tag, Space, Input, Select, Modal, Descriptions, message, Popconfirm, Avatar } from 'antd';
import { SearchOutlined, EyeOutlined, LockOutlined, UnlockOutlined, MailOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

const { Search } = Input;
const { Option } = Select;

export default function Users() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [page, pageSize, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.getUsers({ page, pageSize, search: searchText, status: statusFilter });
      setUsers(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchUsers();
  };

  const handleViewDetail = async (user) => {
    try {
      const res = await api.getUserDetail(user.id);
      setCurrentUser(res.data);
      setDetailVisible(true);
    } catch (error) {
      message.error('获取用户详情失败');
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      const newStatus = user.status === 'active' ? 'disabled' : 'active';
      await api.updateUser(user.id, { status: newStatus });
      message.success('状态更新成功');
      fetchUsers();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      width: 80,
      render: (id) => id.slice(0, 8) + '...'
    },
    { 
      title: '头像', 
      dataIndex: 'avatar', 
      width: 60,
      render: (avatar, record) => (
        <Avatar style={{ backgroundColor: '#F59E0B' }}>
          {(record.username || 'U')[0].toUpperCase()}
        </Avatar>
      )
    },
    { 
      title: '用户名', 
      dataIndex: 'username',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    { 
      title: '钱包地址', 
      dataIndex: 'walletAddress',
      width: 180,
      render: (address) => address ? (
        <code style={{ fontSize: 11, color: '#666' }}>
          {address.slice(0, 6)}...{address.slice(-4)}
        </code>
      ) : '-'
    },
    { 
      title: '推荐码', 
      dataIndex: 'referralCode',
      render: (code) => code ? <Tag color="blue">{code}</Tag> : '-'
    },
    { 
      title: '推荐人', 
      dataIndex: 'referrer',
      render: (referrer) => referrer ? <Tag color="orange">{referrer}</Tag> : '-'
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '禁用'}
        </Tag>
      )
    },
    { 
      title: 'KYC', 
      dataIndex: 'kycStatus',
      render: (status) => {
        const colors = { pending: 'orange', approved: 'green', rejected: 'red' };
        const texts = { pending: '待审核', approved: '已认证', rejected: '已拒绝', none: '未认证' };
        return <Tag color={colors[status] || 'default'}>{texts[status] || '未认证'}</Tag>;
      }
    },
    { 
      title: '注册时间', 
      dataIndex: 'createdAt',
      width: 160,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Popconfirm
            title={record.status === 'active' ? '确定禁用该用户？' : '确定启用该用户？'}
            onConfirm={() => handleToggleStatus(record)}
          >
            <Button 
              type="link" 
              size="small" 
              danger={record.status === 'active'}
              icon={record.status === 'active' ? <LockOutlined /> : <UnlockOutlined />}
            >
              {record.status === 'active' ? '禁用' : '启用'}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>👥 用户管理</h2>
      
      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <Space wrap>
          <Search
            placeholder="搜索用户名/邮箱/手机"
            allowClear
            style={{ width: 300 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={handleSearch}
            enterButton={<SearchOutlined />}
          />
          <Select
            style={{ width: 150 }}
            placeholder="状态筛选"
            allowClear
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
          >
            <Option value="active">活跃</Option>
            <Option value="disabled">禁用</Option>
          </Select>
          <Button type="primary" onClick={handleSearch} style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
            搜索
          </Button>
        </Space>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={users}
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
        title={<span style={{ fontSize: 18 }}>📋 用户详情</span>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {currentUser && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="用户ID">{currentUser.id}</Descriptions.Item>
            <Descriptions.Item label="用户名">{currentUser.username}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{currentUser.email}</Descriptions.Item>
            <Descriptions.Item label="手机">{currentUser.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={currentUser.status === 'active' ? 'green' : 'red'}>
                {currentUser.status === 'active' ? '活跃' : '禁用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="KYC状态">
              <Tag color={currentUser.kycStatus === 'approved' ? 'green' : 'orange'}>
                {currentUser.kycStatus === 'approved' ? '已认证' : '未认证'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="推荐码">{currentUser.referralCode || '-'}</Descriptions.Item>
            <Descriptions.Item label="推荐人">{currentUser.referrer || '-'}</Descriptions.Item>
            <Descriptions.Item label="钱包地址" span={2}>
              <code style={{ fontSize: 12 }}>{currentUser.walletAddress || '-'}</code>
            </Descriptions.Item>
            <Descriptions.Item label="总资产">{currentUser.totalAssets || '0.00'} USDT</Descriptions.Item>
            <Descriptions.Item label="质押金额">{currentUser.stakedAmount || '0.00'} USDT</Descriptions.Item>
            <Descriptions.Item label="C2C订单数">{currentUser.c2cOrderCount || 0}</Descriptions.Item>
            <Descriptions.Item label="推广人数">{currentUser.referralCount || 0}</Descriptions.Item>
            <Descriptions.Item label="注册时间" span={2}>{currentUser.createdAt}</Descriptions.Item>
            <Descriptions.Item label="最后登录" span={2}>{currentUser.lastLoginAt || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
