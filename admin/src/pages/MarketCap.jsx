import React, { useState, useEffect } from 'react';
import {
  Card, Space, Button, Modal, Form, InputNumber, message, Row, Col,
  Statistic, Switch, Table, Tag, Typography, Divider, Spin, Result,
  Progress, Tooltip, Badge, Input, Select, Timeline, Alert
} from 'antd';
import {
  RobotOutlined, SettingOutlined, HistoryOutlined, ReloadOutlined,
  RiseOutlined, FallOutlined, ThunderboltOutlined, SafetyCertificateOutlined,
  PauseCircleOutlined, PlayCircleOutlined, DollarOutlined, LineChartOutlined,
  InfoCircleOutlined, WarningOutlined
} from '@ant-design/icons';
import * as api from '../utils/api';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

export default function MarketCap() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 市值数据
  const [marketCapData, setMarketCapData] = useState({
    currentMarketCap: 0,
    targetMarketCap: 0,
    circulatingSupply: 0,
    currentPrice: 0,
    change24h: 0,
    progress: 0,
  });

  // AI调控配置
  const [aiConfig, setAiConfig] = useState({
    enabled: false,
    autoAdjust: true,
    targetMarketCap: 1000000,
    minPrice: 0.001,
    maxPrice: 0.1,
    adjustFrequency: 'hourly',
    maxAdjustPercent: 5,
    stopLossPercent: 10,
    takeProfitPercent: 50,
    strategy: 'gradual', // gradual, aggressive, conservative
  });

  // 调控历史
  const [adjustmentHistory, setAdjustmentHistory] = useState([]);

  // 弹窗状态
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [manualAdjustModalVisible, setManualAdjustModalVisible] = useState(false);
  const [configForm] = Form.useForm();
  const [manualForm] = Form.useForm();

  useEffect(() => {
    fetchData();
    // 设置定时刷新
    const interval = setInterval(fetchData, 30000); // 30秒刷新一次
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      // 获取ARA价格和市值数据
      const pricesRes = await api.getTokenPrices();
      if (pricesRes?.data) {
        const ara = pricesRes.data.find(p => p.symbol === 'ARA');
        if (ara) {
          // 模拟市值计算 (实际应该从后端获取)
          const circulatingSupply = 1000000000; // 10亿
          const currentMarketCap = (ara.price || 0) * circulatingSupply;
          
          setMarketCapData({
            currentMarketCap,
            targetMarketCap: aiConfig.targetMarketCap,
            circulatingSupply,
            currentPrice: ara.price || 0,
            change24h: ara.change24h || 0,
            progress: Math.min((currentMarketCap / aiConfig.targetMarketCap) * 100, 100),
          });
        }
      }

      // 获取AI调控配置
      try {
        const configRes = await api.getMarketCapConfig();
        if (configRes?.data) {
          setAiConfig(prev => ({ ...prev, ...configRes.data }));
        }
      } catch (err) {
        console.log('获取配置失败，使用默认配置');
      }

      // 获取调控历史
      try {
        const historyRes = await api.getMarketCapHistory(20);
        if (historyRes?.data) {
          setAdjustmentHistory(historyRes.data);
        }
      } catch (err) {
        console.log('获取历史失败');
      }

      setError(null);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || '获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存AI配置
  const handleSaveConfig = async (values) => {
    try {
      const res = await api.updateMarketCapConfig(values);
      if (res?.success) {
        message.success('配置保存成功');
        setAiConfig(prev => ({ ...prev, ...values }));
        setConfigModalVisible(false);
        fetchData();
      }
    } catch (err) {
      message.error('保存失败');
    }
  };

  // 手动调整市值
  const handleManualAdjust = async (values) => {
    try {
      const res = await api.manualMarketCapAdjust(values);
      if (res?.success) {
        message.success('调整任务已提交');
        setManualAdjustModalVisible(false);
        manualForm.resetFields();
        fetchData();
      }
    } catch (err) {
      message.error('调整失败');
    }
  };

  // 切换AI开关
  const handleToggleAI = async (enabled) => {
    try {
      const res = await api.updateMarketCapConfig({ enabled });
      if (res?.success) {
        setAiConfig(prev => ({ ...prev, enabled }));
        message.success(enabled ? 'AI调控已启动' : 'AI调控已暂停');
      }
    } catch (err) {
      message.error('操作失败');
    }
  };

  // 格式化金额
  const formatMoney = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(2)}K`;
    }
    return `$${value?.toFixed(2) || '0'}`;
  };

  if (loading && !marketCapData.currentMarketCap) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16, color: '#666' }}>加载AI市值管理数据...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Result
        status="error"
        title="加载失败"
        subTitle={error}
        extra={
          <Button type="primary" icon={<ReloadOutlined />} onClick={fetchData}>
            重试
          </Button>
        }
      />
    );
  }

  // 历史表格列
  const historyColumns = [
    {
      title: '时间',
      dataIndex: 'created_at',
      width: 180,
      render: (v) => v ? new Date(v).toLocaleString() : '-',
    },
    {
      title: '操作类型',
      dataIndex: 'action_type',
      render: (v) => {
        const colors = {
          'price_up': 'green',
          'price_down': 'red',
          'buy_wall': 'blue',
          'sell_wall': 'orange',
          'target_reach': 'gold',
        };
        const labels = {
          'price_up': '拉升价格',
          'price_down': '下调价格',
          'buy_wall': '买入托底',
          'sell_wall': '卖出压制',
          'target_reach': '目标达成',
        };
        return <Tag color={colors[v] || 'default'}>{labels[v] || v}</Tag>;
      },
    },
    {
      title: '调整前市值',
      dataIndex: 'old_market_cap',
      render: (v) => formatMoney(v),
    },
    {
      title: '调整后市值',
      dataIndex: 'new_market_cap',
      render: (v) => <span style={{ color: '#F59E0B', fontWeight: 'bold' }}>{formatMoney(v)}</span>,
    },
    {
      title: '价格变化',
      dataIndex: 'price_change_percent',
      render: (v) => {
        if (!v) return '-';
        const val = parseFloat(v);
        return (
          <span style={{ color: val >= 0 ? '#52c41a' : '#ff4d4f' }}>
            {val >= 0 ? <RiseOutlined /> : <FallOutlined />} {val >= 0 ? '+' : ''}{val.toFixed(2)}%
          </span>
        );
      },
    },
    {
      title: '触发方式',
      dataIndex: 'trigger_type',
      render: (v) => (
        <Tag color={v === 'ai_auto' ? 'blue' : 'purple'}>
          {v === 'ai_auto' ? '🤖 AI自动' : '👤 手动'}
        </Tag>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      render: (v) => v || '-',
    },
  ];

  return (
    <div>
      {/* 页面标题 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          <RobotOutlined style={{ marginRight: 8, color: '#F59E0B' }} />
          AI市值管理
        </Title>
        <Space>
          <Button icon={<SettingOutlined />} onClick={() => {
            configForm.setFieldsValue(aiConfig);
            setConfigModalVisible(true);
          }}>
            策略配置
          </Button>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新
          </Button>
        </Space>
      </div>

      {/* AI状态提示 */}
      <Alert
        message={
          <Space>
            {aiConfig.enabled ? (
              <>
                <Badge status="processing" />
                <Text>AI市值调控运行中</Text>
                <Text type="secondary">| 策略: {aiConfig.strategy === 'gradual' ? '稳健型' : aiConfig.strategy === 'aggressive' ? '激进型' : '保守型'}</Text>
              </>
            ) : (
              <>
                <Badge status="warning" />
                <Text>AI市值调控已暂停</Text>
              </>
            )}
          </Space>
        }
        type={aiConfig.enabled ? 'info' : 'warning'}
        style={{ marginBottom: 24 }}
        action={
          <Switch
            checked={aiConfig.enabled}
            onChange={handleToggleAI}
            checkedChildren={<><RobotOutlined /> 运行中</>}
            unCheckedChildren={<><PauseCircleOutlined /> 已暂停</>}
          />
        }
      />

      {/* 市值概览卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<Text type="secondary">当前市值</Text>}
              value={marketCapData.currentMarketCap}
              formatter={(value) => formatMoney(value)}
              valueStyle={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 28 }}
              prefix={<DollarOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                24h: 
                <span style={{ 
                  color: marketCapData.change24h >= 0 ? '#52c41a' : '#ff4d4f',
                  marginLeft: 4 
                }}>
                  {marketCapData.change24h >= 0 ? '+' : ''}{marketCapData.change24h}%
                </span>
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<Text type="secondary">目标市值</Text>}
              value={aiConfig.targetMarketCap}
              formatter={(value) => formatMoney(value)}
              valueStyle={{ color: '#1890ff', fontWeight: 'bold', fontSize: 28 }}
              prefix={<LineChartOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Progress 
                percent={marketCapData.progress} 
                size="small"
                strokeColor={{
                  '0%': '#F59E0B',
                  '100%': '#52c41a',
                }}
                format={(percent) => `${percent?.toFixed(1)}%`}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<Text type="secondary">当前价格</Text>}
              value={marketCapData.currentPrice}
              precision={6}
              prefix="$"
              valueStyle={{ fontWeight: 'bold', fontSize: 28 }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                价格区间: ${aiConfig.minPrice} - ${aiConfig.maxPrice}
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12 }}>
            <Statistic
              title={<Text type="secondary">流通供应</Text>}
              value={marketCapData.circulatingSupply}
              formatter={(value) => `${(value / 1000000).toFixed(0)}M`}
              valueStyle={{ fontWeight: 'bold', fontSize: 28 }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                ARA 代币
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 策略状态 & 操作 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card 
            title={<><SafetyCertificateOutlined /> 调控参数</>}
            style={{ borderRadius: 12 }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text type="secondary">单次最大调整</Text>
                <div style={{ fontSize: 20, fontWeight: 'bold', color: '#F59E0B' }}>
                  {aiConfig.maxAdjustPercent}%
                </div>
              </Col>
              <Col span={12}>
                <Text type="secondary">调整频率</Text>
                <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                  {aiConfig.adjustFrequency === 'hourly' ? '每小时' : 
                   aiConfig.adjustFrequency === 'daily' ? '每日' : '实时'}
                </div>
              </Col>
              <Col span={12}>
                <Text type="secondary">止损线</Text>
                <div style={{ fontSize: 20, fontWeight: 'bold', color: '#ff4d4f' }}>
                  -{aiConfig.stopLossPercent}%
                </div>
              </Col>
              <Col span={12}>
                <Text type="secondary">止盈线</Text>
                <div style={{ fontSize: 20, fontWeight: 'bold', color: '#52c41a' }}>
                  +{aiConfig.takeProfitPercent}%
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title={<><ThunderboltOutlined /> 快速操作</>}
            style={{ borderRadius: 12 }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button 
                type="primary" 
                block 
                size="large"
                icon={<RiseOutlined />}
                style={{ background: '#52c41a', borderColor: '#52c41a' }}
                onClick={() => {
                  manualForm.setFieldsValue({ action_type: 'price_up', adjust_percent: 2 });
                  setManualAdjustModalVisible(true);
                }}
              >
                手动拉升
              </Button>
              <Button 
                block 
                size="large"
                icon={<FallOutlined />}
                danger
                onClick={() => {
                  manualForm.setFieldsValue({ action_type: 'price_down', adjust_percent: 2 });
                  setManualAdjustModalVisible(true);
                }}
              >
                手动下调
              </Button>
              <Button 
                block 
                size="large"
                icon={<SettingOutlined />}
                onClick={() => {
                  configForm.setFieldsValue(aiConfig);
                  setConfigModalVisible(true);
                }}
              >
                修改策略
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 调控历史 */}
      <Card 
        title={<><HistoryOutlined /> 调控历史</>}
        style={{ borderRadius: 12 }}
        extra={
          <Text type="secondary">
            最近 {adjustmentHistory.length} 条记录
          </Text>
        }
      >
        <Table
          columns={historyColumns}
          dataSource={adjustmentHistory}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: '暂无调控记录' }}
        />
      </Card>

      {/* 策略配置弹窗 */}
      <Modal
        title={<><SettingOutlined /> AI市值调控策略配置</>}
        open={configModalVisible}
        onCancel={() => setConfigModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form 
          form={configForm} 
          onFinish={handleSaveConfig} 
          layout="vertical"
          initialValues={aiConfig}
        >
          <Alert
            message="配置说明"
            description="AI将根据目标市值和当前市场情况，自动调整ARA价格以维持市值稳定。"
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />

          <Form.Item name="targetMarketCap" label="目标市值 ($)" rules={[{ required: true }]}>
            <InputNumber 
              style={{ width: '100%' }} 
              min={10000} 
              max={10000000000}
              formatter={value => `$${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/\$\s?|(,*)/g, '')}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="minPrice" label="最低价格 ($)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0.00001} precision={6} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="maxPrice" label="最高价格 ($)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0.00001} precision={6} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="strategy" label="调控策略" rules={[{ required: true }]}>
            <Select>
              <Option value="conservative">
                <Space>
                  <SafetyCertificateOutlined style={{ color: '#52c41a' }} />
                  保守型 - 小幅慢调，风险低
                </Space>
              </Option>
              <Option value="gradual">
                <Space>
                  <LineChartOutlined style={{ color: '#1890ff' }} />
                  稳健型 - 适中调整，平衡风险
                </Space>
              </Option>
              <Option value="aggressive">
                <Space>
                  <ThunderboltOutlined style={{ color: '#ff4d4f' }} />
                  激进型 - 大幅快调，风险高
                </Space>
              </Option>
            </Select>
          </Form.Item>

          <Form.Item name="adjustFrequency" label="调整频率" rules={[{ required: true }]}>
            <Select>
              <Option value="realtime">实时 (每分钟检测)</Option>
              <Option value="hourly">每小时</Option>
              <Option value="daily">每日</Option>
            </Select>
          </Form.Item>

          <Form.Item name="maxAdjustPercent" label="单次最大调整比例 (%)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0.1} max={20} precision={1} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stopLossPercent" label="止损线 (%)" rules={[{ required: true }]}>
                <InputNumber 
                  style={{ width: '100%' }} 
                  min={1} 
                  max={50} 
                  precision={1}
                  addonBefore="-"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="takeProfitPercent" label="止盈线 (%)" rules={[{ required: true }]}>
                <InputNumber 
                  style={{ width: '100%' }} 
                  min={1} 
                  max={100} 
                  precision={1}
                  addonBefore="+"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setConfigModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" style={{ background: '#F59E0B', borderColor: '#F59E0B' }}>
                保存配置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 手动调整弹窗 */}
      <Modal
        title={<><ThunderboltOutlined /> 手动市值调整</>}
        open={manualAdjustModalVisible}
        onCancel={() => setManualAdjustModalVisible(false)}
        footer={null}
      >
        <Form 
          form={manualForm} 
          onFinish={handleManualAdjust} 
          layout="vertical"
        >
          <Alert
            message="注意"
            description="手动调整将立即执行价格变动，请谨慎操作。"
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />

          <Form.Item name="action_type" label="操作类型" rules={[{ required: true }]}>
            <Select>
              <Option value="price_up">
                <Space><RiseOutlined style={{ color: '#52c41a' }} /> 拉升价格</Space>
              </Option>
              <Option value="price_down">
                <Space><FallOutlined style={{ color: '#ff4d4f' }} /> 下调价格</Space>
              </Option>
              <Option value="buy_wall">
                <Space><DollarOutlined style={{ color: '#1890ff' }} /> 买入托底</Space>
              </Option>
            </Select>
          </Form.Item>

          <Form.Item name="adjust_percent" label="调整幅度 (%)" rules={[{ required: true }]}>
            <InputNumber 
              style={{ width: '100%' }} 
              min={0.1} 
              max={20} 
              precision={2}
              step={0.5}
            />
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={2} placeholder="请输入调整原因（可选）" />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setManualAdjustModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" danger>
                确认执行
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
