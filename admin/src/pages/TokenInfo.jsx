import React, { useState, useEffect } from 'react';
import {
  Table, Card, Button, Modal, Form, Input, message, Space, Tag, Popconfirm
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import * as api from '../utils/api';

const { TextArea } = Input;

export default function TokenInfo() {
  const [loading, setLoading] = useState(true);
  const [tokenInfoList, setTokenInfoList] = useState([]);
  const [editVisible, setEditVisible] = useState(false);
  const [currentToken, setCurrentToken] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchTokenInfo();
  }, []);

  const fetchTokenInfo = async () => {
    setLoading(true);
    try {
      const res = await api.getTokenInfoList();
      if (res && res.data) {
        setTokenInfoList(res.data);
      }
    } catch (err) {
      console.error('获取代币信息失败:', err);
      message.error('获取代币信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setCurrentToken(record);
    form.setFieldsValue({
      name: record.name || '',
      description: record.description || '',
      issueDate: record.issueDate || '',
      totalSupply: record.totalSupply || '',
      consensusMechanism: record.consensusMechanism || '',
      blockchainNetwork: record.blockchainNetwork || '',
      websiteUrl: record.websiteUrl || '',
      whitepaperUrl: record.whitepaperUrl || '',
    });
    setEditVisible(true);
  };

  const handleAdd = () => {
    setCurrentToken(null);
    form.resetFields();
    setEditVisible(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (currentToken) {
        // 更新
        await api.updateTokenInfo(currentToken.symbol, values);
        message.success('更新成功');
      } else {
        // 新增
        if (!values.symbol) {
          message.error('请输入代币符号');
          return;
        }
        await api.createTokenInfo(values);
        message.success('创建成功');
      }
      
      setEditVisible(false);
      fetchTokenInfo();
    } catch (err) {
      console.error('保存失败:', err);
      message.error(err.message || '保存失败');
    }
  };

  const columns = [
    {
      title: '代币符号',
      dataIndex: 'symbol',
      key: 'symbol',
      width: 100,
      render: (text) => <Tag color="gold">{text}</Tag>
    },
    {
      title: '代币名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => (
        <span style={{ maxWidth: 300, display: 'block' }}>
          {text?.substring(0, 60)}{text?.length > 60 ? '...' : ''}
        </span>
      )
    },
    {
      title: '发行时间',
      dataIndex: 'issueDate',
      key: 'issueDate',
      width: 120,
    },
    {
      title: '发行总量',
      dataIndex: 'totalSupply',
      key: 'totalSupply',
      width: 100,
    },
    {
      title: '共识机制',
      dataIndex: 'consensusMechanism',
      key: 'consensusMechanism',
      width: 140,
    },
    {
      title: '区块链网络',
      dataIndex: 'blockchainNetwork',
      key: 'blockchainNetwork',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="代币信息管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增代币
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={tokenInfoList}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={currentToken ? `编辑 ${currentToken.symbol}` : '新增代币'}
        open={editVisible}
        onOk={handleSave}
        onCancel={() => setEditVisible(false)}
        width={600}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          {!currentToken && (
            <Form.Item
              name="symbol"
              label="代币符号"
              rules={[{ required: true, message: '请输入代币符号' }]}
            >
              <Input placeholder="如: BTC, ETH, ARA" maxLength={20} />
            </Form.Item>
          )}
          
          <Form.Item
            name="name"
            label="代币名称"
            rules={[{ required: true, message: '请输入代币名称' }]}
          >
            <Input placeholder="如: Bitcoin, Ethereum" maxLength={100} />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="代币描述"
          >
            <TextArea 
              rows={4} 
              placeholder="代币介绍内容，显示在代币详情页" 
              maxLength={1000}
              showCount
            />
          </Form.Item>
          
          <Form.Item
            name="issueDate"
            label="发行时间"
          >
            <Input placeholder="如: 2009-01-03" maxLength={50} />
          </Form.Item>
          
          <Form.Item
            name="totalSupply"
            label="发行总量"
          >
            <Input placeholder="如: 2100万" maxLength={100} />
          </Form.Item>
          
          <Form.Item
            name="consensusMechanism"
            label="共识机制"
          >
            <Input placeholder="如: 工作量证明(PoW)" maxLength={100} />
          </Form.Item>
          
          <Form.Item
            name="blockchainNetwork"
            label="区块链网络"
          >
            <Input placeholder="如: Bitcoin, Ethereum" maxLength={100} />
          </Form.Item>
          
          <Form.Item
            name="websiteUrl"
            label="官网地址"
          >
            <Input placeholder="https://..." maxLength={500} />
          </Form.Item>
          
          <Form.Item
            name="whitepaperUrl"
            label="白皮书地址"
          >
            <Input placeholder="https://..." maxLength={500} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
