import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { assetApi, priceApi, type Asset, type TokenPrice } from '@/services/api';
import { createStyles } from './styles';

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();
  
  const [assets, setAssets] = useState<Asset[]>([]);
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
      const [assetsResult, pricesResult] = await Promise.all([
        assetApi.getList(),
        priceApi.getAll(),
      ]);

      if (assetsResult.success && assetsResult.data) {
        setAssets(assetsResult.data.assets);
      }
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
    await Promise.all([loadData(), refreshUser()]);
    setRefreshing(false);
  }, [loadData, refreshUser]);

  // 计算总资产
  const totalBalance = useMemo(() => {
    if (!prices.length || !assets.length) return 0;
    
    return assets.reduce((sum, asset) => {
      const price = prices.find(p => p.token_symbol === asset.token_symbol);
      const priceUsd = price ? parseFloat(price.price_usd) : 0;
      return sum + parseFloat(asset.balance) * priceUsd;
    }, 0);
  }, [assets, prices]);

  // 显示加载状态
  if (authLoading || loading) {
    return (
      <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#00F0FF" />
          <ThemedText variant="caption" color={theme.textMuted} style={{ marginTop: 16 }}>
            LOADING SYSTEM...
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
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#00F0FF"
          />
        }
      >
        {/* Header Section */}
        <ThemedView level="root" style={styles.header}>
          <ThemedText variant="label" color={theme.textMuted} style={styles.greeting}>
            GOOD MORNING
          </ThemedText>
          <ThemedText variant="label" color={theme.textMuted} style={styles.totalBalanceLabel}>
            TOTAL BALANCE
          </ThemedText>
          <ThemedText variant="statLarge" color={theme.textPrimary} style={styles.totalBalance}>
            ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </ThemedText>
          <View style={styles.balanceChange}>
            <FontAwesome6 name="arrow-trend-up" size={14} color="#00FF88" />
            <ThemedText variant="smallMedium" color="#00FF88">
              +0.00% (24h)
            </ThemedText>
          </View>
        </ThemedView>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/wallet')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="wallet" size={18} color="#00F0FF" />
            </View>
            <ThemedText variant="smallMedium" color={theme.textPrimary}>
              钱包
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/wallet-receive')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="qrcode" size={18} color="#00F0FF" />
            </View>
            <ThemedText variant="smallMedium" color={theme.textPrimary}>
              收款
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/wallet-send')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="paper-plane" size={18} color="#00F0FF" />
            </View>
            <ThemedText variant="smallMedium" color={theme.textPrimary}>
              转账
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Assets Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="label" color={theme.textMuted}>
            MY ASSETS
          </ThemedText>
          <TouchableOpacity onPress={() => router.push('/wallet')}>
            <ThemedText variant="labelSmall" color={theme.primary}>
              VIEW ALL
            </ThemedText>
          </TouchableOpacity>
        </View>

        {assets.length > 0 ? assets.map((asset) => {
          const price = prices.find(p => p.token_symbol === asset.token_symbol);
          const balance = parseFloat(asset.balance);
          const value = balance * (price ? parseFloat(price.price_usd) : 0);
          
          return (
            <View key={asset.id} style={styles.assetCard}>
              <View style={styles.assetMain}>
                <View style={styles.assetIcon}>
                  <FontAwesome6 
                    name={
                      asset.token_symbol === 'BTC' ? 'bitcoin' : 
                      asset.token_symbol === 'ETH' ? 'ethereum' : 
                      'coins'
                    } 
                    size={18} 
                    color="#00F0FF" 
                  />
                </View>
                <View style={styles.assetInfo}>
                  <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.assetSymbol}>
                    {asset.token_symbol}
                  </ThemedText>
                  <ThemedText variant="caption" color={theme.textMuted} style={styles.assetName}>
                    {asset.token_symbol === 'BTC' ? 'Bitcoin' : 
                     asset.token_symbol === 'ETH' ? 'Ethereum' : 
                     asset.token_symbol === 'USDT' ? 'Tether' : 
                     'Platform Token'}
                  </ThemedText>
                </View>
                <View style={styles.assetBalance}>
                  <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.assetAmount}>
                    {balance.toFixed(4)}
                  </ThemedText>
                  <ThemedText variant="caption" color={theme.textMuted} style={styles.assetValue}>
                    ${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.assetChange}>
                <ThemedText variant="caption" color={theme.textMuted}>
                  24H CHANGE
                </ThemedText>
                <ThemedText 
                  variant="smallMedium" 
                  color={price?.change_24h?.startsWith('+') ? '#00FF88' : '#FF003C'}
                >
                  {price?.change_24h || '+0.00%'}
                </ThemedText>
              </View>
            </View>
          );
        }) : (
          <View style={styles.emptyState}>
            <FontAwesome6 name="wallet" size={48} color={theme.textMuted} />
            <ThemedText variant="body" color={theme.textMuted} style={{ marginTop: 16 }}>
              暂无资产，请先创建钱包
            </ThemedText>
            <TouchableOpacity 
              style={styles.createWalletBtn}
              onPress={() => router.push('/wallet')}
            >
              <ThemedText variant="smallMedium" color="#0A0A0F">
                创建钱包
              </ThemedText>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.divider} />

        {/* Market Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="label" color={theme.textMuted}>
            MARKET OVERVIEW
          </ThemedText>
        </View>

        {prices.map((item) => (
          <View key={item.token_symbol} style={styles.marketCard}>
            <View style={styles.marketRow}>
              <View style={styles.marketInfo}>
                <View style={styles.marketIcon}>
                  <FontAwesome6 
                    name={
                      item.token_symbol === 'BTC' ? 'bitcoin' : 
                      item.token_symbol === 'ETH' ? 'ethereum' : 
                      'coins'
                    } 
                    size={16} 
                    color="#00F0FF" 
                  />
                </View>
                <View>
                  <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                    {item.token_symbol}
                  </ThemedText>
                  <ThemedText variant="caption" color={theme.textMuted}>
                    {item.token_symbol === 'BTC' ? 'Bitcoin' : 
                     item.token_symbol === 'ETH' ? 'Ethereum' : 
                     'Platform'}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.marketPrice}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  ${parseFloat(item.price_usd).toLocaleString()}
                </ThemedText>
                <ThemedText 
                  variant="captionMedium" 
                  color={item.change_24h?.startsWith('+') ? '#00FF88' : '#FF003C'}
                >
                  {item.change_24h || '+0.00%'}
                </ThemedText>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
