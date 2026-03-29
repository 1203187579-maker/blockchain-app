import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { priceApi, type TokenPrice } from '@/services/api';
import { createStyles } from './styles';

export default function MarketScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [prices, setPrices] = useState<TokenPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  // 加载数据
  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const pricesResult = await priceApi.getAll();
      if (pricesResult.success && pricesResult.data) {
        setPrices(pricesResult.data.prices);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // 显示加载状态
  if (authLoading || loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <ThemedText variant="caption" color={theme.textMuted} style={{ marginTop: 16 }}>
            加载中...
          </ThemedText>
        </View>
      </Screen>
    );
  }

  // 未登录状态
  if (!isAuthenticated) {
    return null;
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#F59E0B"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <ThemedText variant="h3" style={styles.headerTitle}>
            行情
          </ThemedText>
        </View>

        {/* Market List */}
        {prices.length > 0 ? prices.map((item) => {
          const changeValue = parseFloat(item.change_24h || '0');
          const isUp = changeValue >= 0;
          
          return (
            <View key={item.token_symbol} style={styles.marketCard}>
              <View style={styles.marketRow}>
                <View style={styles.marketLeft}>
                  <View style={styles.marketIcon}>
                    <FontAwesome6 
                      name={
                        item.token_symbol === 'BTC' ? 'bitcoin' : 
                        item.token_symbol === 'ETH' ? 'ethereum' : 
                        'coins'
                      } 
                      size={22} 
                      color="#F59E0B" 
                    />
                  </View>
                  <View style={styles.marketInfo}>
                    <ThemedText variant="bodyMedium" style={styles.marketSymbol}>
                      {item.token_symbol}
                    </ThemedText>
                    <ThemedText variant="caption" style={styles.marketName}>
                      {item.token_symbol === 'BTC' ? 'Bitcoin' : 
                       item.token_symbol === 'ETH' ? 'Ethereum' : 
                       item.token_symbol === 'USDT' ? 'Tether' :
                       'Platform Token'}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.marketRight}>
                  <ThemedText variant="bodyMedium" style={styles.marketPrice}>
                    ${parseFloat(item.price_usd).toLocaleString()}
                  </ThemedText>
                  <ThemedText 
                    variant="smallMedium" 
                    style={isUp ? styles.marketChangeUp : styles.marketChangeDown}
                  >
                    {isUp ? '+' : ''}{changeValue.toFixed(2)}%
                  </ThemedText>
                </View>
              </View>
            </View>
          );
        }) : (
          <View style={styles.emptyState}>
            <FontAwesome6 name="chart-line" size={48} color="#6B7280" />
            <ThemedText variant="small" style={styles.emptyText}>
              暂无行情数据
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
