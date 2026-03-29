import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { createStyles } from './styles';

// 模拟数据
const MOCK_ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin', balance: '0.12500000', value: '5234.56', change: '+2.34%' },
  { symbol: 'ETH', name: 'Ethereum', balance: '2.50000000', value: '4125.00', change: '+1.87%' },
  { symbol: 'USDT', name: 'Tether', balance: '1000.00', value: '1000.00', change: '+0.01%' },
  { symbol: 'PLATFORM', name: 'Platform Token', balance: '500.00', value: '125.00', change: '+5.67%' },
];

const MOCK_PRICES = [
  { symbol: 'BTC', price: '41876.52', change: '+2.34%' },
  { symbol: 'ETH', price: '2650.00', change: '+1.87%' },
  { symbol: 'PLATFORM', price: '0.25', change: '+5.67%' },
];

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟加载
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 2000);
  }, []);

  const totalBalance = MOCK_ASSETS.reduce((sum, a) => sum + parseFloat(a.value), 0);
  const totalChange = '+2.15%';

  if (loading) {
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
              {totalChange} (24h)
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
            onPress={() => router.push('/wallet')}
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
            onPress={() => router.push('/wallet')}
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
          <TouchableOpacity>
            <ThemedText variant="labelSmall" color={theme.primary}>
              VIEW ALL
            </ThemedText>
          </TouchableOpacity>
        </View>

        {MOCK_ASSETS.map((asset) => (
          <View key={asset.symbol} style={styles.assetCard}>
            <View style={styles.assetMain}>
              <View style={styles.assetIcon}>
                <FontAwesome6 
                  name={asset.symbol === 'BTC' ? 'bitcoin' : asset.symbol === 'ETH' ? 'ethereum' : 'coins'} 
                  size={18} 
                  color="#00F0FF" 
                />
              </View>
              <View style={styles.assetInfo}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.assetSymbol}>
                  {asset.symbol}
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted} style={styles.assetName}>
                  {asset.name}
                </ThemedText>
              </View>
              <View style={styles.assetBalance}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.assetAmount}>
                  {parseFloat(asset.balance).toFixed(4)}
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted} style={styles.assetValue}>
                  ${parseFloat(asset.value).toLocaleString()}
                </ThemedText>
              </View>
            </View>
            <View style={styles.assetChange}>
              <ThemedText variant="caption" color={theme.textMuted}>
                24H CHANGE
              </ThemedText>
              <ThemedText 
                variant="smallMedium" 
                color={asset.change.startsWith('+') ? '#00FF88' : '#FF003C'}
              >
                {asset.change}
              </ThemedText>
            </View>
          </View>
        ))}

        <View style={styles.divider} />

        {/* Market Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="label" color={theme.textMuted}>
            MARKET OVERVIEW
          </ThemedText>
        </View>

        {MOCK_PRICES.map((item) => (
          <View key={item.symbol} style={styles.marketCard}>
            <View style={styles.marketRow}>
              <View style={styles.marketInfo}>
                <View style={styles.marketIcon}>
                  <FontAwesome6 
                    name={item.symbol === 'BTC' ? 'bitcoin' : item.symbol === 'ETH' ? 'ethereum' : 'coins'} 
                    size={16} 
                    color="#00F0FF" 
                  />
                </View>
                <View>
                  <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                    {item.symbol}
                  </ThemedText>
                  <ThemedText variant="caption" color={theme.textMuted}>
                    {item.symbol === 'BTC' ? 'Bitcoin' : item.symbol === 'ETH' ? 'Ethereum' : 'Platform'}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.marketPrice}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  ${parseFloat(item.price).toLocaleString()}
                </ThemedText>
                <ThemedText 
                  variant="captionMedium" 
                  color={item.change.startsWith('+') ? '#00FF88' : '#FF003C'}
                >
                  {item.change}
                </ThemedText>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
