import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { FontAwesome6 } from '@expo/vector-icons';
import { createStyles } from './styles';
import { assetApi, Transaction } from '@/services/api';

// 交易类型映射
const TYPE_CONFIG: Record<string, { label: string; icon: string; color: 'green' | 'red' | 'purple' | 'blue'; isPositive: boolean }> = {
  deposit: { label: '充值', icon: 'arrow-down', color: 'green', isPositive: true },
  withdraw: { label: '提现', icon: 'arrow-up', color: 'red', isPositive: false },
  transfer: { label: '转账', icon: 'arrow-right-arrow-left', color: 'blue', isPositive: false },
  stake: { label: '质押', icon: 'lock', color: 'purple', isPositive: false },
  redeem: { label: '赎回', icon: 'unlock', color: 'green', isPositive: true },
  reward: { label: '奖励', icon: 'gift', color: 'green', isPositive: true },
  c2c_buy: { label: '买入', icon: 'cart-shopping', color: 'green', isPositive: true },
  c2c_sell: { label: '卖出', icon: 'tag', color: 'red', isPositive: false },
  airdrop: { label: '空投', icon: 'parachute-box', color: 'green', isPositive: true },
  admin_deposit: { label: '充值', icon: 'plus-circle', color: 'green', isPositive: true },
  admin_deduct: { label: '扣减', icon: 'minus-circle', color: 'red', isPositive: false },
};

// 筛选选项
const FILTER_OPTIONS = [
  { key: 'all', label: '全部' },
  { key: 'stake', label: '质押' },
  { key: 'redeem', label: '赎回' },
  { key: 'reward', label: '奖励' },
  { key: 'transfer', label: '转账' },
  { key: 'deposit', label: '充值' },
  { key: 'withdraw', label: '提现' },
  { key: 'c2c_buy', label: '买入' },
  { key: 'c2c_sell', label: '卖出' },
  { key: 'airdrop', label: '空投' },
];

const ICON_COLORS = {
  green: '#22C55E',
  red: '#EF4444',
  purple: '#A855F7',
  blue: '#3B82F6',
};

export default function TransactionsScreen() {
  const styles = useMemo(() => createStyles({} as any), []);
  const { isAuthenticated } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showFilter, setShowFilter] = useState(false);

  const fetchTransactions = useCallback(async () => {
    try {
      const type = activeFilter === 'all' ? undefined : activeFilter;
      const response = await assetApi.getTransactions({ type, page: 1, limit: 50 });
      if (response.success && response.data) {
        setTransactions(response.data.transactions || []);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTransactions();
    }
  }, [isAuthenticated, fetchTransactions]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTransactions();
  }, [fetchTransactions]);

  const handleFilterSelect = (key: string) => {
    setActiveFilter(key);
    setShowFilter(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatAmount = (amount: string) => {
    const num = Math.abs(parseFloat(amount));
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
    return num.toFixed(4);
  };

  const getIconStyle = (color: string) => {
    const map: Record<string, any> = {
      green: styles.iconGreen,
      red: styles.iconRed,
      purple: styles.iconPurple,
      blue: styles.iconBlue,
    };
    return map[color] || styles.iconGreen;
  };

  const getAmountStyle = (isPositive: boolean) => {
    return isPositive ? styles.amountGreen : styles.amountRed;
  };

  const getCurrentFilterLabel = () => {
    const found = FILTER_OPTIONS.find(opt => opt.key === activeFilter);
    return found ? found.label : '全部';
  };

  if (!isAuthenticated) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="lock" size={40} color="#6B7280" />
          <Text style={styles.emptyText}>请先登录</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#000000" statusBarStyle="light">
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#F59E0B" />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* 标题和筛选按钮 */}
        <View style={styles.header}>
          <ThemedText variant="h2" style={{ color: '#FFFFFF' }}>交易记录</ThemedText>
          <TouchableOpacity 
            style={styles.filterToggle}
            onPress={() => setShowFilter(!showFilter)}
          >
            <Text style={styles.filterToggleText}>{getCurrentFilterLabel()}</Text>
            <FontAwesome6 
              name={showFilter ? "chevron-up" : "chevron-down"} 
              size={12} 
              color="#F59E0B" 
            />
          </TouchableOpacity>
        </View>

        {/* 筛选选项 - 可展开/收缩 */}
        {showFilter && (
          <View style={styles.filterWrap}>
            <View style={styles.filterRow}>
              {FILTER_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.filterButton, activeFilter === opt.key && styles.filterButtonActive]}
                  onPress={() => handleFilterSelect(opt.key)}
                >
                  <Text style={[styles.filterButtonText, activeFilter === opt.key && styles.filterButtonTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* 列表 */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#F59E0B" />
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome6 name="receipt" size={40} color="#6B7280" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>暂无记录</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {transactions.map((tx) => {
              const config = TYPE_CONFIG[tx.type] || { label: tx.type, icon: 'circle', color: 'blue' as const, isPositive: false };
              const iconColor = ICON_COLORS[config.color];
              
              return (
                <View key={tx.id} style={styles.transactionCard}>
                  {/* 图标 */}
                  <View style={[styles.iconWrap, getIconStyle(config.color)]}>
                    <FontAwesome6 name={config.icon as any} size={20} color={iconColor} />
                  </View>

                  {/* 内容 */}
                  <View style={styles.contentSection}>
                    <View style={styles.topRow}>
                      <Text style={styles.typeText}>{config.label}</Text>
                      <Text style={[styles.amountText, getAmountStyle(config.isPositive)]}>
                        {config.isPositive ? '+' : '-'}{formatAmount(tx.amount)} {tx.token_symbol}
                      </Text>
                    </View>
                    <View style={styles.bottomRow}>
                      <Text style={styles.dateText}>{formatDate(tx.created_at)}</Text>
                      <Text style={styles.tokenText}>{tx.status === 'completed' ? '已完成' : '处理中'}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
