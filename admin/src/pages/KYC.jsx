import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Button, Modal, Descriptions, message, Popconfirm, Image, Row, Col, Statistic } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import * as api from '../utils/api.jsx';

export default function KYC() {
  const [loading, setLoading] = useState(true);
  const [kycList, setKycList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentKYC, setCurrentKYC] = useState(null);
  const [rejectVisible, setRejectVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchKYCList();
  }, [page, pageSize, statusFilter]);

  const fetchKYCList = async () => {
    setLoading(true);
    try {
      const res = await api.getKYCList({ page, pageSize, status: statusFilter });
      setKycList(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      console.error('Failed to fetch KYC list:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record) => {
    setCurrentKYC(record);
    setDetailVisible(true);
  };

  const handleApprove = async (id) => {
    try {
      await api.approveKYC(id);
      message.success('KYC已通过');
      fetchKYCList();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      message.error('请输入拒绝原因');
      return;
    }
    try {
      await api.rejectKYC(currentKYC.id, rejectReason);
      message.success('KYC已拒绝');
      setRejectVisible(false);
      setRejectReason('');
      fetchKYCList();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      width: 80 
    },
    { 
      title: '用户', 
      dataIndex: 'username',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    { 
      title: '真实姓名', 
      dataIndex: 'fullName' 
    },
    { 
      title: '证件类型', 
      dataIndex: 'idType',
      render: (type) => type === 'passport' ? '护照' : '身份证'
    },
    { 
      title: '证件号码', 
      dataIndex: 'idNumber',
      render: (num) => `${num.slice(0, 4)}****${num.slice(-4)}`
    },
    { 
      title: '国家/地区', 
      dataIndex: 'country' 
    },
    { 
      title: '状态', 
      dataIndex: 'status',
      render: (status) => {
        const colors = { pending: 'orange', approved: 'green', rejected: 'red' };
        const texts = { pending: '待审核', approved: '已通过', rejected: '已拒绝' };
        return <Tag color={colors[status]}>{texts[status]}</Tag>;
      }
    },
    { 
      title: '提交时间', 
      dataIndex: 'createdAt',
      width: 180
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
          {record.status === 'pending' && (
            <>
              <Popconfirm
                title="确定通过该KYC申请?"
                onConfirm={() => handleApprove(record.id)}
              >
                <Button type="link" size="small" style={{ color: '#52c41a' }}>通过</Button>
              </Popconfirm>
              <Button 
                type="link" 
                size="small" 
                danger
                onClick={() => {
                  setCurrentKYC(record);
                  setRejectVisible(true);
                }}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>🛡️ KYC认证管理</h2>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="待审核"
              value={kycList.filter(k => k.status === 'pending').length}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<SafetyCertificateOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="已通过"
              value={kycList.filter(k => k.status === 'approved').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title="已拒绝"
              value={kycList.filter(k => k.status === 'rejected').length}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16, borderRadius: 12 }}>
        <Space>
          <span>状态筛选:</span>
          <Button type={statusFilter === '' ? 'primary' : 'default'} onClick={() => setStatusFilter('')}>
            全部
          </Button>
          <Button type={statusFilter === 'pending' ? 'primary' : 'default'} onClick={() => setStatusFilter('pending')}>
            待审核
          </Button>
          <Button type={statusFilter === 'approved' ? 'primary' : 'default'} onClick={() => setStatusFilter('approved')}>
            已通过
          </Button>
          <Button type={statusFilter === 'rejected' ? 'primary' : 'default'} onClick={() => setStatusFilter('rejected')}>
            已拒绝
          </Button>
        </Space>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={kycList}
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
        title={<span style={{ fontSize: 18 }}>📋 KYC详情</span>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          currentKYC?.status === 'pending' && (
            <>
              <Button key="reject" danger onClick={() => {
                setDetailVisible(false);
                setRejectVisible(true);
              }}>
                拒绝
              </Button>
              <Button 
                key="approve" 
                type="primary" 
                style={{ background: '#52c41a', borderColor: '#52c41a' }}
                onClick={() => {
                  handleApprove(currentKYC.id);
                  setDetailVisible(false);
                }}
              >
                通过
              </Button>
            </>
          ),
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {currentKYC && (
          <div>
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="用户">{currentKYC.username}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={currentKYC.status === 'approved' ? 'green' : 'orange'}>
                  {currentKYC.status === 'approved' ? '已通过' : '待审核'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="真实姓名">{currentKYC.fullName}</Descriptions.Item>
              <Descriptions.Item label="性别">{currentKYC.gender || '-'}</Descriptions.Item>
              <Descriptions.Item label="出生日期">{currentKYC.birthDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="国籍">{currentKYC.country}</Descriptions.Item>
              <Descriptions.Item label="证件类型">
                {currentKYC.idType === 'passport' ? '护照' : '身份证'}
              </Descriptions.Item>
              <Descriptions.Item label="证件号码">{currentKYC.idNumber}</Descriptions.Item>
              <Descriptions.Item label="有效期">{currentKYC.idExpiry || '-'}</Descriptions.Item>
              <Descriptions.Item label="地址">{currentKYC.address || '-'}</Descriptions.Item>
              <Descriptions.Item label="提交时间" span={2}>{currentKYC.createdAt}</Descriptions.Item>
            </Descriptions>
            
            <h4 style={{ marginBottom: 12 }}>证件照片</h4>
            <Space>
              <div style={{ textAlign: 'center' }}>
                <p style={{ marginBottom: 8 }}>证件正面</p>
                <Image
                  width={200}
                  height={150}
                  src={currentKYC.idFrontUrl || 'https://via.placeholder.com/200x150?text=ID+Front'}
                  style={{ borderRadius: 8 }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ marginBottom: 8 }}>证件背面</p>
                <Image
                  width={200}
                  height={150}
                  src={currentKYC.idBackUrl || 'https://via.placeholder.com/200x150?text=ID+Back'}
                  style={{ borderRadius: 8 }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ marginBottom: 8 }}>手持证件</p>
                <Image
                  width={200}
                  height={150}
                  src={currentKYC.selfieUrl || 'https://via.placeholder.com/200x150?text=Selfie'}
                  style={{ borderRadius: 8 }}
                />
              </div>
            </Space>
          </div>
        )}
      </Modal>

      <Modal
        title="拒绝KYC申请"
        open={rejectVisible}
        onCancel={() => {
          setRejectVisible(false);
          setRejectReason('');
        }}
        onOk={handleReject}
        okText="确认拒绝"
        okButtonProps={{ danger: true }}
      >
        <p>请输入拒绝原因:</p>
        <textarea
          style={{
            width: '100%',
            minHeight: 100,
            padding: 12,
            borderRadius: 8,
            border: '1px solid #d9d9d9'
          }}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="请输入拒绝原因..."
        />
      </Modal>
    </div>
  );
}
