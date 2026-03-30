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
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { assetApi, priceApi, stakeApi, walletApi, type Asset, type TokenPrice } from '@/services/api';
import { createStyles } from './styles';

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();
  
  const [assets, setAssets] = useState<Asset[]>([]);
  const [prices, setPrices] = useState<TokenPrice[]>([]);
  const [stakeConfig, setStakeConfig] = useState<any[]>([]);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAssetsExpanded, setIsAssetsExpanded] = useState(false);

  // 显示的代币列表（默认显示前2个）
  const displayAssets = isAssetsExpanded ? assets : assets.slice(0, 2);
  const hasMoreAssets = assets.length > 2;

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
      const [assetsResult, pricesResult, configResult, walletsResult] = await Promise.all([
        assetApi.getList(),
        priceApi.getAll(),
        stakeApi.getConfig(),
        walletApi.getList(),
      ]);

      if (assetsResult.success && assetsResult.data) {
        setAssets(assetsResult.data.assets);
      }
      if (pricesResult.success && pricesResult.data) {
        setPrices(pricesResult.data.prices);
      }
      if (configResult.success && configResult.data) {
        setStakeConfig(configResult.data.configs || []);
      }
      if (walletsResult.success && walletsResult.data && walletsResult.data.wallets && walletsResult.data.wallets.length > 0) {
        const addr = walletsResult.data.wallets[0].address;
        setWalletAddress(`${addr.slice(0, 6)}...${addr.slice(-4)}`);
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
        {/* Top Bar - Notification & Settings */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.topBarButton}>
            <FontAwesome6 name="bell" size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topBarButton}>
            <FontAwesome6 name="gear" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Asset Card - Orange Background */}
        <View style={styles.assetCard}>
          <View style={styles.assetCardHeader}>
            <ThemedText variant="label" style={styles.totalAssetLabel}>
              总资产价值
            </ThemedText>
            <View style={styles.chainTag}>
              <View style={styles.chainDot} />
              <ThemedText variant="captionMedium" style={styles.chainText}>
                Berachain
              </ThemedText>
            </View>
          </View>
          <ThemedText variant="statLarge" style={styles.totalBalance}>
            ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </ThemedText>
          <View style={styles.walletAddress}>
            <ThemedText variant="small" style={styles.walletAddressText}>
              {walletAddress || '0x1234...5678'}
            </ThemedText>
            <FontAwesome6 name="copy" size={14} color="rgba(0,0,0,0.6)" />
          </View>
        </View>

        {/* Quick Actions - 4 Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/wallet-send')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="paper-plane" size={20} color="#F59E0B" />
            </View>
            <ThemedText variant="captionMedium" style={styles.quickActionText}>
              发送
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/wallet-receive')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="qrcode" size={20} color="#F59E0B" />
            </View>
            <ThemedText variant="captionMedium" style={styles.quickActionText}>
              接收
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/c2c')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="arrow-right-arrow-left" size={20} color="#F59E0B" />
            </View>
            <ThemedText variant="captionMedium" style={styles.quickActionText}>
              C2C
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionBtn}
            onPress={() => router.push('/stake')}
          >
            <View style={styles.quickActionIcon}>
              <FontAwesome6 name="leaf" size={20} color="#F59E0B" />
            </View>
            <ThemedText variant="captionMedium" style={styles.quickActionText}>
              质押
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Token Assets Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="title" style={styles.sectionTitle}>
            代币资产
          </ThemedText>
        </View>

        <View style={styles.tokenList}>
          {assets.length > 0 ? (
            <>
              {displayAssets.map((asset) => {
                const price = prices.find(p => p.token_symbol === asset.token_symbol);
                const balance = parseFloat(asset.balance);
                const value = balance * (price ? parseFloat(price.price_usd) : 0);
                
                return (
                  <View key={asset.id} style={styles.tokenItem}>
                    <View style={styles.tokenLeft}>
                      <View style={styles.tokenIcon}>
                        <FontAwesome6 
                          name={
                            asset.token_symbol === 'BTC' ? 'bitcoin' : 
                            asset.token_symbol === 'ETH' ? 'ethereum' : 
                            asset.token_symbol === 'ARA' ? 'gem' :
                            'coins'
                          } 
                          size={20} 
                          color="#F59E0B" 
                        />
                      </View>
                      <View style={styles.tokenInfo}>
                        <ThemedText variant="bodyMedium" style={styles.tokenSymbol}>
                          {asset.token_symbol}
                        </ThemedText>
                        <ThemedText variant="caption" style={styles.tokenName}>
                          {asset.token_symbol === 'BTC' ? 'Bitcoin' : 
                           asset.token_symbol === 'ETH' ? 'Ethereum' : 
                           asset.token_symbol === 'ARA' ? 'Ara Token' :
                           asset.token_symbol === 'USDT' ? 'Tether' : 
                           'Platform Token'}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.tokenRight}>
                      <ThemedText variant="bodyMedium" style={styles.tokenBalance}>
                        {balance.toFixed(4)}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.tokenValue}>
                        ${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </ThemedText>
                    </View>
                  </View>
                );
              })}
              {hasMoreAssets && (
                <TouchableOpacity 
                  style={styles.showMoreBtn}
                  onPress={() => setIsAssetsExpanded(!isAssetsExpanded)}
                >
                  <ThemedText variant="smallMedium" style={styles.showMoreText}>
                    {isAssetsExpanded ? '收起' : `查看全部 ${assets.length} 种代币`}
                  </ThemedText>
                  <FontAwesome6 
                    name={isAssetsExpanded ? "chevron-up" : "chevron-down"} 
                    size={12} 
                    color="#F59E0B" 
                  />
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View style={styles.emptyTokenState}>
              <FontAwesome6 name="wallet" size={40} color="#6B7280" />
              <ThemedText variant="small" style={styles.emptyTokenText}>
                暂无资产
              </ThemedText>
            </View>
          )}
        </View>

        {/* Market Section - 行情 */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="title" style={styles.sectionTitle}>
            行情
          </ThemedText>
        </View>

        <View style={styles.marketSection}>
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
            <View style={styles.emptyTokenState}>
              <FontAwesome6 name="chart-line" size={40} color="#6B7280" />
              <ThemedText variant="small" style={styles.emptyTokenText}>
                暂无行情数据
              </ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
