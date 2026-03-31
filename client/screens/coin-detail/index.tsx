import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Dimensions,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { KLineChartComponent } from '@/components/KLineChart';
import { AnimatedKLine } from '@/components/AnimatedKLine';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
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
  const [interval, setInterval] = useState('1h');
  const [loading, setLoading] = useState(true);
  const [klineLoading, setKlineLoading] = useState(false);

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
  const fetchKlineData = async (intervalValue: string) => {
    setKlineLoading(true);
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_BASE_URL}/api/v1/market/klines/${symbol}USDT?interval=${intervalValue}&limit=100`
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

  // 初始化加载
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchPriceData();
      await fetchKlineData(interval);
      setLoading(false);
    };
    init();
  }, [symbol]);

  // 时间周期变化时重新加载K线
  useEffect(() => {
    if (symbol) {
      fetchKlineData(interval);
    }
  }, [interval, symbol]);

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

  const handleIntervalChange = (newInterval: string) => {
    setInterval(newInterval);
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={styles.pairName}>{symbol}/USDT</Text>
            <Text style={styles.pairFullName}>{tokenInfo.name}</Text>
          </View>
          <TouchableOpacity style={styles.favoriteButton}>
            <FontAwesome6 name="star" size={18} color="#F59E0B" />
          </TouchableOpacity>
        </View>

        {/* 动态金色山形K线图 */}
        <View style={styles.animatedChartContainer}>
          {closePrices.length > 0 ? (
            <AnimatedKLine
              data={closePrices}
              width={screenWidth}
              height={220}
              color="#F59E0B"
              animationDuration={2500}
              autoPlay={true}
            />
          ) : null}
        </View>

        {/* Price Info */}
        <View style={styles.priceCard}>
          <Text style={[styles.currentPrice, isPositive ? styles.priceUp : styles.priceDown]}>
            ${formatPrice(priceData?.priceUsd)}
          </Text>
          <View style={styles.priceChangeRow}>
            <Text style={[styles.priceChangeText, isPositive ? styles.priceUp : styles.priceDown]}>
              {isPositive ? '+' : ''}{changeValue.toFixed(2)}%
            </Text>
            <Text style={{ color: '#6B7280', fontSize: 14 }}>24h</Text>
          </View>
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
        </View>

        {/* K线图表详情 */}
        <View style={styles.chartContainer}>
          <KLineChartComponent
            data={klineData}
            pairSymbol={`${symbol}/USDT`}
            currentPrice={priceData ? parseFloat(priceData.priceUsd) : undefined}
            priceChange24h={changeValue}
            loading={klineLoading}
            onIntervalChange={handleIntervalChange}
          />
        </View>
      </ScrollView>

      {/* 底部交易按钮 */}
      <View style={styles.tradeButtons}>
        <TouchableOpacity style={styles.buyButton}>
          <Text style={styles.tradeButtonText}>买入</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.sellButton}>
          <Text style={styles.tradeButtonText}>卖出</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}
