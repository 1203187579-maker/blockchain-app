import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { AnimatedKLine } from '@/components/AnimatedKLine';
import TradeModal from '@/components/TradeModal';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { tradeApi, priceApi } from '@/services/api';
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
  
  // 交易相关状态
  const [tradeModalVisible, setTradeModalVisible] = useState(false);
  const [usdtBalance, setUsdtBalance] = useState(0);
  const [coinBalance, setCoinBalance] = useState(0);
  const [isTradingEnabled, setIsTradingEnabled] = useState(true);
  
  // 交易历史
  const [tradeHistory, setTradeHistory] = useState<TradeHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // 获取价格数据
  const fetchPriceData = async () => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_BASE_URL}/api/v1/market/price/${symbol}`
      );
      const result = await response.json();
      if (result.success) {
        setPriceData(result.data);
      }
    } catch (error) {
      console.error('获取价格失败:', error);
    }
  };

  // 获取K线数据
  const fetchKlineData = async () => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_BASE_URL}/api/v1/market/klines/${symbol}USDT?interval=1h&limit=100`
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
    }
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

  // 获取用户余额（使用封装的API，自动携带token）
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

  // 获取交易历史
  const fetchTradeHistory = async () => {
    setHistoryLoading(true);
    try {
      const result = await tradeApi.getHistory(20, 0);
      if (result.success && result.data) {
        // 只显示当前币种的交易记录
        const filtered = (result.data as TradeHistoryItem[]).filter(
          item => item.base_currency === symbol
        );
        setTradeHistory(filtered);
      }
    } catch (error) {
      console.error('获取交易历史失败:', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  // 处理交易（使用封装的API，自动携带token）
  const handleTrade = async (type: 'buy' | 'sell', amount: number, price: number) => {
    try {
      const result = await tradeApi.execute({
        tradeType: type,
        baseCurrency: symbol,
        amount,
        price,
      });
      
      if (result.success) {
        Alert.alert('成功', `${type === 'buy' ? '买入' : '卖出'}成功`);
        // 刷新余额和历史
        fetchUserBalance();
        fetchTradeHistory();
        return;
      } else {
        throw new Error(result.error || '交易失败');
      }
    } catch (error: any) {
      throw new Error(error.message || '交易失败');
    }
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
      fetchTradeHistory();
    }, [symbol])
  );

  const tokenInfo = TOKEN_INFO[symbol] || { name: symbol, icon: 'coins' };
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

  // 从K线数据提取收盘价用于动态图表
  const closePrices = useMemo(() => {
    return klineData.map(d => d.close);
  }, [klineData]);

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
        {/* Header - 价格在左上角 */}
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

        {/* 动态金色山形K线图 */}
        <View style={{ marginTop: 60 }}>
          {closePrices.length > 0 ? (
            <AnimatedKLine
              data={closePrices}
              width={screenWidth}
              height={200}
              color="#F59E0B"
              animationDuration={2500}
              autoPlay={true}
            />
          ) : null}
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

        {/* 交易历史 */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>交易记录</Text>
          </View>
          
          {historyLoading ? (
            <ActivityIndicator size="small" color="#F59E0B" />
          ) : tradeHistory.length === 0 ? (
            <View style={styles.historyEmpty}>
              <FontAwesome6 name="receipt" size={24} color="#4B5563" />
              <Text style={styles.historyEmptyText}>暂无交易记录</Text>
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

        {/* 底部占位，避免被交易按钮遮挡 */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* 底部交易按钮 */}
      <View style={styles.tradeButtons}>
        <TouchableOpacity 
          style={styles.buyButton}
          onPress={() => setTradeModalVisible(true)}
        >
          <Text style={styles.tradeButtonText}>买入</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.sellButton}
          onPress={() => setTradeModalVisible(true)}
        >
          <Text style={styles.tradeButtonText}>卖出</Text>
        </TouchableOpacity>
      </View>

      {/* 交易弹窗 */}
      <TradeModal
        visible={tradeModalVisible}
        coinId={symbol}
        coinName={symbol}
        currentPrice={priceData ? parseFloat(priceData.priceUsd) : 0}
        usdtBalance={usdtBalance}
        coinBalance={coinBalance}
        isTradingEnabled={isTradingEnabled}
        onClose={() => setTradeModalVisible(false)}
        onTrade={handleTrade}
      />
    </Screen>
  );
}
