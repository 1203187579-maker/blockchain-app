import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Tag, Space, Input, Select, Modal, Descriptions, message, Popconfirm, Avatar, Form, InputNumber, Tooltip, Typography } from 'antd';
import { SearchOutlined, EyeOutlined, LockOutlined, UnlockOutlined, MailOutlined, PlusCircleOutlined, MinusCircleOutlined, KeyOutlined, SyncOutlined, CopyOutlined } from '@ant-design/icons';
import * as api from '../utils/api';

const { Search } = Input;
const { Option } = Select;
const { Text } = Typography;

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
  
  // 充值/扣减相关状态
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [adjustUser, setAdjustUser] = useState(null);
  const [adjustType, setAdjustType] = useState('add'); // 'add' 或 'subtract'
  const [adjustForm] = Form.useForm();
  const [adjustLoading, setAdjustLoading] = useState(false);
  
  // 钱包解密相关状态
  const [decryptVisible, setDecryptVisible] = useState(false);
  const [decryptPassword, setDecryptPassword] = useState('');
  const [decryptLoading, setDecryptLoading] = useState(false);
  const [decryptedData, setDecryptedData] = useState(null);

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
      setDecryptedData(null);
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

  // 打开充值弹窗
  const handleOpenAdjust = (user, type) => {
    setAdjustUser(user);
    setAdjustType(type);
    adjustForm.resetFields();
    adjustForm.setFieldsValue({ symbol: 'USDT', amount: undefined, remark: '' });
    setAdjustVisible(true);
  };

  // 执行充值/扣减
  const handleAdjustSubmit = async () => {
    try {
      const values = await adjustForm.validateFields();
      setAdjustLoading(true);
      
      await api.adjustUserAsset(adjustUser.id, {
        symbol: values.symbol,
        amount: adjustType === 'subtract' ? -values.amount : values.amount,
        remark: values.remark || (adjustType === 'add' ? '后台充值' : '后台扣减'),
      });
      
      message.success(adjustType === 'add' ? '充值成功' : '扣减成功');
      setAdjustVisible(false);
      fetchUsers();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    } finally {
      setAdjustLoading(false);
    }
  };

  // 解密钱包
  const handleDecryptWallet = async () => {
    if (!decryptPassword.trim()) {
      message.warning('请输入支付密码');
      return;
    }
    
    setDecryptLoading(true);
    try {
      const res = await api.decryptUserWallet(currentUser.id, decryptPassword);
      if (res.success) {
        setDecryptedData(res.data);
        message.success('解密成功');
        setDecryptVisible(false);
      } else {
        message.error(res.message || '解密失败');
      }
    } catch (error) {
      message.error('解密失败：' + (error.message || '密码错误'));
    } finally {
      setDecryptLoading(false);
    }
  };

  // 复制到剪贴板
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    message.success('已复制到剪贴板');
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
      width: 220,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button 
            type="link" 
            size="small" 
            style={{ color: '#52c41a' }}
            icon={<PlusCircleOutlined />}
            onClick={() => handleOpenAdjust(record, 'add')}
          >
            充值
          </Button>
          <Button 
            type="link" 
            size="small" 
            style={{ color: '#ff4d4f' }}
            icon={<MinusCircleOutlined />}
            onClick={() => handleOpenAdjust(record, 'subtract')}
          >
            扣减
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
          <>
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

            {/* 钱包密钥信息 */}
            <Card 
              title={
                <Space>
                  <KeyOutlined style={{ color: '#F59E0B' }} />
                  <span>钱包密钥</span>
                  <Tag color="blue">{currentUser.walletType || '未知类型'}</Tag>
                  {currentUser.hasMnemonic && <Tag color="green">有助记词</Tag>}
                  {currentUser.hasPrivateKey && <Tag color="green">有私钥</Tag>}
                  {!currentUser.hasMnemonic && !currentUser.hasPrivateKey && <Tag color="red">无密钥</Tag>}
                </Space>
              } 
              style={{ marginTop: 16, borderRadius: 8 }}
              size="small"
              extra={
                <Button 
                  type="primary" 
                  icon={<LockOutlined />}
                  onClick={() => {
                    setDecryptPassword('');
                    setDecryptVisible(true);
                  }}
                  style={{ background: '#F59E0B', borderColor: '#F59E0B' }}
                >
                  解密查看
                </Button>
              }
            >
              {decryptedData ? (
                <div>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>助记词：</Text>
                    <Tag color={decryptedData.mnemonic ? 'green' : 'red'} style={{ marginLeft: 8 }}>
                      {decryptedData.mnemonic ? '有' : '无'}
                    </Tag>
                    {decryptedData.mnemonic && (
                      <div style={{ marginTop: 8, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                        <Text code style={{ fontSize: 13 }}>{decryptedData.mnemonic}</Text>
                        <Button 
                          type="link" 
                          size="small" 
                          icon={<CopyOutlined />}
                          onClick={() => handleCopy(decryptedData.mnemonic)}
                        >
                          复制
                        </Button>
                      </div>
                    )}
                  </div>
                  <div>
                    <Text strong>私钥：</Text>
                    <Tag color={decryptedData.privateKey ? 'green' : 'red'} style={{ marginLeft: 8 }}>
                      {decryptedData.privateKey ? '有' : '无'}
                    </Tag>
                    {decryptedData.privateKey && (
                      <div style={{ marginTop: 8, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                        <Text code style={{ fontSize: 12, wordBreak: 'break-all' }}>{decryptedData.privateKey}</Text>
                        <Button 
                          type="link" 
                          size="small" 
                          icon={<CopyOutlined />}
                          onClick={() => handleCopy(decryptedData.privateKey)}
                        >
                          复制
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ padding: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary">钱包地址：</Text>
                    <Text code>{currentUser.walletAddress}</Text>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary">钱包类型：</Text>
                    <Text>{currentUser.walletType === 'created' ? '创建' : 
                           currentUser.walletType === 'imported_mnemonic' ? '助记词导入' : 
                           currentUser.walletType === 'imported_private_key' ? '私钥导入' : '未知'}</Text>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary">助记词状态：</Text>
                    <Tag color={currentUser.hasMnemonic ? 'green' : 'red'}>
                      {currentUser.hasMnemonic ? '已存储' : '未存储'}
                    </Tag>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary">私钥状态：</Text>
                    <Tag color={currentUser.hasPrivateKey ? 'green' : 'red'}>
                      {currentUser.hasPrivateKey ? '已存储' : '未存储'}
                    </Tag>
                  </div>
                  <div style={{ marginTop: 16, padding: 12, background: '#fffbe6', borderRadius: 4, border: '1px solid #ffe58f' }}>
                    <Text type="warning">⚠️ 点击右上角"解密查看"按钮，输入用户支付密码可查看明文助记词和私钥</Text>
                  </div>
                </div>
              )}
            </Card>
          </>
        )}
      </Modal>

      {/* 解密钱包弹窗 */}
      <Modal
        title={<span style={{ fontSize: 18 }}>🔑 解密钱包</span>}
        open={decryptVisible}
        onCancel={() => setDecryptVisible(false)}
        onOk={handleDecryptWallet}
        confirmLoading={decryptLoading}
        okText="解密"
      >
        <div style={{ marginTop: 16 }}>
          <p style={{ marginBottom: 12, color: '#666' }}>
            请输入用户的支付密码以解密钱包助记词和私钥：
          </p>
          <Input.Password
            placeholder="输入支付密码"
            value={decryptPassword}
            onChange={(e) => setDecryptPassword(e.target.value)}
            size="large"
          />
          <p style={{ marginTop: 12, color: '#999', fontSize: 12 }}>
            ⚠️ 提示：如果用户使用旧版本注册，任何密码都可解密（旧版本未真正加密）
          </p>
        </div>
      </Modal>

      {/* 充值/扣减弹窗 */}
      <Modal
        title={
          <span style={{ fontSize: 18 }}>
            {adjustType === 'add' ? '💰 充值代币' : '📉 扣减代币'}
            {adjustUser && <span style={{ fontSize: 14, color: '#666', marginLeft: 8 }}>
              ({adjustUser.walletAddress?.slice(0,6)}...{adjustUser.walletAddress?.slice(-4)})
            </span>}
          </span>
        }
        open={adjustVisible}
        onCancel={() => setAdjustVisible(false)}
        onOk={handleAdjustSubmit}
        confirmLoading={adjustLoading}
        okText={adjustType === 'add' ? '确认充值' : '确认扣减'}
        okButtonProps={{ danger: adjustType === 'subtract' }}
      >
        <Form form={adjustForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item 
            name="symbol" 
            label="代币类型" 
            rules={[{ required: true, message: '请选择代币类型' }]}
          >
            <Select placeholder="选择代币">
              <Option value="USDT">USDT</Option>
              <Option value="ARA">ARA</Option>
              <Option value="BTC">BTC</Option>
              <Option value="ETH">ETH</Option>
            </Select>
          </Form.Item>
          <Form.Item 
            name="amount" 
            label={adjustType === 'add' ? '充值数量' : '扣减数量'}
            rules={[
              { required: true, message: '请输入数量' },
              { type: 'number', min: 0.0001, message: '数量必须大于0' }
            ]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="输入数量"
              precision={4}
              min={0}
            />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea 
              placeholder="输入备注信息（可选）" 
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
