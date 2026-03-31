import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Alert,
  TextInput,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { InteractiveKLine, KLineInterval } from '@/components/InteractiveKLine';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { tradeApi } from '@/services/api';
import { createStyles } from './styles';

const EXPO_PUBLIC_BACKEND_BASE_URL = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || '';

interface PriceData {
  id: string;
  symbol: string;
  priceUsd: string;
  change24h: string | null;
  volume24h: string | null;
  high24h: string | null;
  low24h: string | null;
  marketCap: string | null;
  priceSource: string;
  updatedAt: string;
}

interface KLineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface OrderbookItem {
  price: string;
  amount: number;
  count: number;
}

interface MyOrder {
  id: string;
  order_type: 'buy' | 'sell';
  base_currency: string;
  quote_currency: string;
  amount: string;
  price: string;
  filled_amount: string;
  status: 'open' | 'partial' | 'filled' | 'cancelled';
  created_at: string;
}

interface TradeHistoryItem {
  id: string;
  trade_type: 'buy' | 'sell';
  base_currency: string;
  quote_currency: string;
  amount: string;
  price: string;
  total_value: string;
  status: string;
  created_at: string;
}

// 代币信息映射
const TOKEN_INFO: Record<string, { name: string; icon: string }> = {
  'ARA': { name: 'Ara Token', icon: 'gem' },
  'BTC': { name: 'Bitcoin', icon: 'bitcoin' },
  'ETH': { name: 'Ethereum', icon: 'ethereum' },
  'USDT': { name: 'Tether USD', icon: 'dollar-sign' },
};

export default function CoinDetailScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const params = useSafeSearchParams<{ symbol: string }>();
  const symbol = params.symbol || 'BTC';

  const screenWidth = Dimensions.get('window').width;

  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [klineData, setKlineData] = useState<KLineData[]>([]);
  const [loading, setLoading] = useState(true);
  const [klineInterval, setKlineInterval] = useState<KLineInterval>('1h');
  const [klineLoading, setKlineLoading] = useState(false);
  
  // 交易相关状态
  const [usdtBalance, setUsdtBalance] = useState(0);
  const [coinBalance, setCoinBalance] = useState(0);
  const [isTradingEnabled, setIsTradingEnabled] = useState(true);
  
  // Tab 切换
  const [activeTab, setActiveTab] = useState<'info' | 'orders' | 'history'>('info');
  
  // 订单簿
  const [bids, setBids] = useState<OrderbookItem[]>([]);
  const [asks, setAsks] = useState<OrderbookItem[]>([]);
  
  // 我的挂单
  const [myOrders, setMyOrders] = useState<MyOrder[]>([]);
  
  // 交易历史
  const [tradeHistory, setTradeHistory] = useState<TradeHistoryItem[]>([]);
  
  // 挂单表单
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [orderAmount, setOrderAmount] = useState('');
  const [orderPrice, setOrderPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 获取价格数据
  const fetchPriceData = async () => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_BASE_URL}/api/v1/market/price/${symbol}`
      );
      const result = await response.json();
      if (result.success) {
        setPriceData(result.data);
        // 设置默认挂单价格
        if (result.data?.priceUsd && !orderPrice) {
          setOrderPrice(parseFloat(result.data.priceUsd).toFixed(4));
        }
      }
    } catch (error) {
      console.error('获取价格失败:', error);
    }
  };

  // 获取K线数据
  const fetchKlineData = async (interval?: KLineInterval) => {
    const currentInterval = interval || klineInterval;
    setKlineLoading(true);
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_BASE_URL}/api/v1/market/klines/${symbol}USDT?interval=${currentInterval}&limit=100`
      );
      const result = await response.json();
      if (result.success) {
        setKlineData(result.data);
      } else {
        setKlineData([]);
      }
    } catch (error) {
      console.error('获取K线数据失败:', error);
      setKlineData([]);
    } finally {
      setKlineLoading(false);
    }
  };

  // K线周期切换
  const handleIntervalChange = (newInterval: KLineInterval) => {
    setKlineInterval(newInterval);
    fetchKlineData(newInterval);
  };

  // 获取交易配置
  const fetchTradeConfig = async () => {
    try {
      const result = await tradeApi.getConfig(symbol);
      if (result.success && result.data) {
        setIsTradingEnabled(result.data.isTradingEnabled);
      }
    } catch (error) {
      console.error('获取交易配置失败:', error);
    }
  };

  // 获取用户余额
  const fetchUserBalance = async () => {
    try {
      const result = await tradeApi.getBalance();
      if (result.success && result.data) {
        setUsdtBalance(parseFloat(result.data.usdtBalance) || 0);
        setCoinBalance(parseFloat(result.data.coinBalances?.[symbol]) || 0);
      }
    } catch (error) {
      console.error('获取余额失败:', error);
    }
  };

  // 获取订单簿
  const fetchOrderbook = async () => {
    try {
      const result = await tradeApi.getOrderbook(symbol, 10);
      if (result.success && result.data) {
        setBids(result.data.bids || []);
        setAsks(result.data.asks || []);
      }
    } catch (error) {
      console.error('获取订单簿失败:', error);
    }
  };

  // 获取我的挂单
  const fetchMyOrders = async () => {
    try {
      const result = await tradeApi.getMyOrders(symbol, 'open');
      if (result.success && result.data) {
        setMyOrders(result.data as MyOrder[]);
      }
    } catch (error) {
      console.error('获取我的挂单失败:', error);
    }
  };

  // 获取交易历史
  const fetchTradeHistory = async () => {
    try {
      const result = await tradeApi.getHistory(20, 0);
      if (result.success && result.data) {
        const filtered = (result.data as TradeHistoryItem[]).filter(
          item => item.base_currency === symbol
        );
        setTradeHistory(filtered);
      }
    } catch (error) {
      console.error('获取交易历史失败:', error);
    }
  };

  // 提交挂单
  const handleSubmitOrder = async () => {
    const amount = parseFloat(orderAmount);
    const price = parseFloat(orderPrice);

    if (!amount || amount <= 0) {
      Alert.alert('错误', '请输入有效数量');
      return;
    }
    if (!price || price <= 0) {
      Alert.alert('错误', '请输入有效价格');
      return;
    }

    // 检查余额
    if (orderType === 'buy') {
      const required = amount * price;
      if (usdtBalance < required) {
        Alert.alert('余额不足', `需要 ${required.toFixed(2)} USDT`);
        return;
      }
    } else {
      if (coinBalance < amount) {
        Alert.alert('余额不足', `${symbol} 余额不足`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await tradeApi.createOrder({
        orderType,
        baseCurrency: symbol,
        amount,
        price,
      });

      if (result.success) {
        Alert.alert('成功', result.data?.message || '挂单成功');
        setOrderAmount('');
        // 刷新数据
        fetchUserBalance();
        fetchOrderbook();
        fetchMyOrders();
        fetchTradeHistory();
      } else {
        Alert.alert('失败', result.error || '挂单失败');
      }
    } catch (error: any) {
      Alert.alert('错误', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  // 取消挂单
  const handleCancelOrder = async (orderId: string) => {
    Alert.alert(
      '取消订单',
      '确定要取消此订单吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: async () => {
            try {
              const result = await tradeApi.cancelOrder(orderId);
              if (result.success) {
                Alert.alert('成功', '订单已取消');
                fetchUserBalance();
                fetchMyOrders();
                fetchOrderbook();
              } else {
                Alert.alert('失败', result.error || '取消失败');
              }
            } catch (error: any) {
              Alert.alert('错误', error.message || '网络错误');
            }
          },
        },
      ]
    );
  };

  // 初始化加载
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([
        fetchPriceData(),
        fetchKlineData(),
        fetchTradeConfig(),
        fetchUserBalance(),
        fetchOrderbook(),
        fetchMyOrders(),
        fetchTradeHistory(),
      ]);
      setLoading(false);
    };
    init();
  }, [symbol]);

  // 页面聚焦时刷新数据
  useFocusEffect(
    useCallback(() => {
      fetchPriceData();
      fetchUserBalance();
      fetchOrderbook();
      fetchMyOrders();
      fetchTradeHistory();
    }, [symbol])
  );

  const changeValue = priceData?.change24h ? parseFloat(priceData.change24h) : 0;
  const isPositive = changeValue >= 0;

  // 格式化价格
  const formatPrice = (priceStr: string | null | undefined) => {
    if (!priceStr) return '--';
    const price = parseFloat(priceStr);
    if (isNaN(price)) return '--';
    if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (price >= 1) return price.toFixed(4);
    return price.toFixed(8);
  };

  // 格式化成交量
  const formatVolume = (volumeStr: string | null | undefined) => {
    if (!volumeStr) return '--';
    const volume = parseFloat(volumeStr);
    if (isNaN(volume)) return '--';
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
    return volume.toFixed(2);
  };

  // 格式化时间
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}小时前`;
    return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  };

  // 计算最大深度用于显示比例
  const maxDepth = useMemo(() => {
    const allAmounts = [...bids, ...asks].map(o => o.amount);
    return Math.max(...allAmounts, 0.001);
  }, [bids, asks]);

  if (loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      <ScrollView style={styles.container} bounces={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <FontAwesome6 name="arrow-left" size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.pairName}>{symbol}/USDT</Text>
              <View style={styles.headerTopRow}>
                <Text style={[styles.currentPrice, isPositive ? styles.priceUp : styles.priceDown]}>
                  ${formatPrice(priceData?.priceUsd)}
                </Text>
                <Text style={[styles.priceChangeText, isPositive ? styles.priceUp : styles.priceDown]}>
                  {isPositive ? '+' : ''}{changeValue.toFixed(2)}%
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
              <FontAwesome6 name="star" size={18} color="#F59E0B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* K线图 */}
        <View style={{ marginTop: 10 }}>
          <InteractiveKLine
            data={klineData}
            width={screenWidth}
            height={260}
            color="#F59E0B"
            animationDuration={1500}
            autoPlay={true}
            interval={klineInterval}
            onIntervalChange={handleIntervalChange}
          />
          {klineLoading && (
            <View style={styles.klineLoading}>
              <ActivityIndicator size="small" color="#F59E0B" />
            </View>
          )}
        </View>

        {/* 统计数据 */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>24h最高</Text>
            <Text style={styles.statValue}>${formatPrice(priceData?.high24h)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>24h最低</Text>
            <Text style={styles.statValue}>${formatPrice(priceData?.low24h)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>24h成交</Text>
            <Text style={styles.statValue}>${formatVolume(priceData?.volume24h)}</Text>
          </View>
        </View>

        {/* 挂单表单 */}
        <View style={styles.orderForm}>
          <View style={styles.orderFormHeader}>
            <Text style={styles.orderFormTitle}>限价挂单</Text>
            <View style={styles.orderTypeToggle}>
              <TouchableOpacity 
                style={[styles.orderTypeBtn, orderType === 'buy' && styles.orderTypeBtnActive]}
                onPress={() => setOrderType('buy')}
              >
                <Text style={[styles.orderTypeText, orderType === 'buy' && styles.orderTypeTextActive]}>买入</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.orderTypeBtn, orderType === 'sell' && styles.orderTypeBtnActive]}
                onPress={() => setOrderType('sell')}
              >
                <Text style={[styles.orderTypeText, orderType === 'sell' && styles.orderTypeTextActive]}>卖出</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.inputRow}>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>数量 ({symbol})</Text>
              <TextInput
                style={styles.input}
                value={orderAmount}
                onChangeText={setOrderAmount}
                placeholder="0.00"
                placeholderTextColor="#4B5563"
                keyboardType="decimal-pad"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>价格 (USDT)</Text>
              <TextInput
                style={styles.input}
                value={orderPrice}
                onChangeText={setOrderPrice}
                placeholder="0.00"
                placeholderTextColor="#4B5563"
                keyboardType="decimal-pad"
              />
            </View>
          </View>
          
          <Text style={styles.balanceInfo}>
            可用: {orderType === 'buy' ? `${usdtBalance.toFixed(2)} USDT` : `${coinBalance.toFixed(8)} ${symbol}`}
          </Text>

          <TouchableOpacity 
            style={[styles.submitBtn, orderType === 'buy' ? styles.submitBtnBuy : styles.submitBtnSell]}
            onPress={handleSubmitOrder}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>
                {orderType === 'buy' ? '挂买单' : '挂卖单'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Tab 切换 */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'info' && styles.tabActive]}
            onPress={() => setActiveTab('info')}
          >
            <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>代币信息</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'orders' && styles.tabActive]}
            onPress={() => setActiveTab('orders')}
          >
            <Text style={[styles.tabText, activeTab === 'orders' && styles.tabTextActive]}>我的挂单</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'history' && styles.tabActive]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>成交记录</Text>
          </TouchableOpacity>
        </View>

        {/* 代币信息 */}
        {activeTab === 'info' && (
          <View style={styles.tokenInfoContainer}>
            {/* 代币基本信息 */}
            <View style={styles.tokenInfoCard}>
              <View style={styles.tokenInfoHeader}>
                <View style={styles.tokenIconLarge}>
                  <FontAwesome6 
                    name={TOKEN_INFO[symbol]?.icon || 'coins'} 
                    size={32} 
                    color="#F59E0B" 
                  />
                </View>
                <View style={styles.tokenInfoTitle}>
                  <Text style={styles.tokenName}>{TOKEN_INFO[symbol]?.name || symbol}</Text>
                  <Text style={styles.tokenSymbol}>{symbol}</Text>
                </View>
              </View>
              
              <Text style={styles.tokenDescription}>
                {symbol === 'ARA' 
                  ? 'ARA是平台的治理代币，持有者可参与平台决策投票，享受质押收益分红，并用于支付平台手续费。ARA总供应量有限，通过质押奖励和活动激励逐步释放。'
                  : symbol === 'BTC'
                  ? 'Bitcoin（比特币）是世界上第一个去中心化的加密货币，由中本聪于2009年创建。它采用工作量证明机制，具有稀缺性、去中心化和安全性等特点，被视为数字黄金。'
                  : symbol === 'ETH'
                  ? 'Ethereum（以太坊）是一个开源的区块链平台，支持智能合约和去中心化应用（DApp）的开发。ETH是以太坊网络的原生代币，用于支付交易费用和计算服务。'
                  : symbol === 'USDT'
                  ? 'Tether USD（泰达币）是一种与美元1:1锚定的稳定币，由Tether公司发行。USDT广泛用于加密货币交易和转账，提供价格稳定性和流动性。'
                  : `${symbol}是一种数字资产，可在本平台进行交易和转账。`
                }
              </Text>
            </View>

            {/* 代币数据 */}
            <View style={styles.tokenDataCard}>
              <Text style={styles.cardTitle}>市场数据</Text>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>当前价格</Text>
                <Text style={[styles.dataValue, isPositive ? styles.priceUp : styles.priceDown]}>
                  ${formatPrice(priceData?.priceUsd)}
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>24h涨跌幅</Text>
                <Text style={[styles.dataValue, isPositive ? styles.priceUp : styles.priceDown]}>
                  {isPositive ? '+' : ''}{changeValue.toFixed(2)}%
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>24h最高价</Text>
                <Text style={styles.dataValue}>${formatPrice(priceData?.high24h)}</Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>24h最低价</Text>
                <Text style={styles.dataValue}>${formatPrice(priceData?.low24h)}</Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>24h成交量</Text>
                <Text style={styles.dataValue}>${formatVolume(priceData?.volume24h)}</Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>市值</Text>
                <Text style={styles.dataValue}>
                  {priceData?.marketCap ? `$${formatVolume(priceData.marketCap)}` : '--'}
                </Text>
              </View>
            </View>

            {/* 代币特性 */}
            <View style={styles.tokenDataCard}>
              <Text style={styles.cardTitle}>代币特性</Text>
              
              <View style={styles.featureGrid}>
                <View style={styles.featureItem}>
                  <FontAwesome6 name="shield-halved" size={20} color="#F59E0B" />
                  <Text style={styles.featureLabel}>安全可靠</Text>
                </View>
                <View style={styles.featureItem}>
                  <FontAwesome6 name="bolt" size={20} color="#F59E0B" />
                  <Text style={styles.featureLabel}>快速交易</Text>
                </View>
                <View style={styles.featureItem}>
                  <FontAwesome6 name="chart-line" size={20} color="#F59E0B" />
                  <Text style={styles.featureLabel}>实时行情</Text>
                </View>
                <View style={styles.featureItem}>
                  <FontAwesome6 name="lock" size={20} color="#F59E0B" />
                  <Text style={styles.featureLabel}>资产安全</Text>
                </View>
              </View>
            </View>

            {/* 链上信息 */}
            <View style={styles.tokenDataCard}>
              <Text style={styles.cardTitle}>链上信息</Text>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>发行时间</Text>
                <Text style={styles.dataValue}>
                  {symbol === 'BTC' ? '2009-01-03' : 
                   symbol === 'ETH' ? '2015-07-30' : 
                   symbol === 'USDT' ? '2014-10-06' : 
                   symbol === 'ARA' ? '2024-01-01' : '--'}
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>发行总量</Text>
                <Text style={styles.dataValue}>
                  {symbol === 'BTC' ? '2100万' : 
                   symbol === 'ETH' ? '无上限' : 
                   symbol === 'USDT' ? '动态增发' : 
                   symbol === 'ARA' ? '1亿' : '--'}
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>共识机制</Text>
                <Text style={styles.dataValue}>
                  {symbol === 'BTC' ? '工作量证明(PoW)' : 
                   symbol === 'ETH' ? '权益证明(PoS)' : 
                   symbol === 'USDT' ? '中心化发行' : 
                   symbol === 'ARA' ? '权益证明(PoS)' : '--'}
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>区块链网络</Text>
                <Text style={styles.dataValue}>
                  {symbol === 'BTC' ? 'Bitcoin' : 
                   symbol === 'ETH' ? 'Ethereum' : 
                   symbol === 'USDT' ? '多链' : 
                   symbol === 'ARA' ? 'ARA Chain' : '--'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 我的挂单 */}
        {activeTab === 'orders' && (
          <View style={styles.myOrdersSection}>
            {myOrders.length === 0 ? (
              <View style={styles.myOrdersEmpty}>
                <FontAwesome6 name="clipboard" size={24} color="#4B5563" />
                <Text style={styles.myOrdersEmptyText}>暂无挂单</Text>
              </View>
            ) : (
              myOrders.map((order) => (
                <View key={order.id} style={styles.myOrderItem}>
                  <View style={styles.myOrderRow}>
                    <View style={styles.myOrderLeft}>
                      <Text style={[
                        styles.myOrderType,
                        { color: order.order_type === 'buy' ? '#22C55E' : '#EF4444' }
                      ]}>
                        {order.order_type === 'buy' ? '买入' : '卖出'}
                      </Text>
                      <Text style={styles.myOrderAmount}>
                        {parseFloat(order.amount).toFixed(4)} {order.base_currency}
                      </Text>
                    </View>
                    <View style={styles.myOrderRight}>
                      <Text style={styles.myOrderPrice}>${formatPrice(order.price)}</Text>
                      <Text style={styles.myOrderStatus}>
                        {order.status === 'open' ? '待成交' : '部分成交'}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.cancelBtn}
                    onPress={() => handleCancelOrder(order.id)}
                  >
                    <Text style={styles.cancelBtnText}>撤销</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* 成交记录 */}
        {activeTab === 'history' && (
          <View style={styles.historySection}>
            {tradeHistory.length === 0 ? (
              <View style={styles.historyEmpty}>
                <FontAwesome6 name="receipt" size={24} color="#4B5563" />
                <Text style={styles.historyEmptyText}>暂无成交记录</Text>
              </View>
            ) : (
              tradeHistory.map((item) => (
                <View key={item.id} style={styles.historyItem}>
                  <View style={styles.historyLeft}>
                    <View style={[
                      styles.historyTypeBadge,
                      item.trade_type === 'buy' ? styles.historyTypeBuy : styles.historyTypeSell
                    ]}>
                      <Text style={[
                        styles.historyTypeText,
                        { color: item.trade_type === 'buy' ? '#22C55E' : '#EF4444' }
                      ]}>
                        {item.trade_type === 'buy' ? '买入' : '卖出'}
                      </Text>
                    </View>
                    <Text style={styles.historyAmount}>
                      {parseFloat(item.amount).toFixed(4)} {item.base_currency}
                    </Text>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={styles.historyPrice}>
                      ${parseFloat(item.total_value).toFixed(2)}
                    </Text>
                    <Text style={styles.historyTime}>{formatTime(item.created_at)}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* 底部占位 */}
        <View style={{ height: 50 }} />
      </ScrollView>
    </Screen>
  );
}
