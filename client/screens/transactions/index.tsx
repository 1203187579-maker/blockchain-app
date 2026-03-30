import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { FontAwesome6 } from '@expo/vector-icons';
import { createStyles } from './styles';
import { assetApi, Transaction } from '@/services/api';

// 交易类型映射
const TRANSACTION_TYPE_MAP: Record<string, { label: string; icon: string; isPositive: boolean }> = {
  deposit: { label: '充值', icon: 'arrow-down', isPositive: true },
  withdraw: { label: '提现', icon: 'arrow-up', isPositive: false },
  transfer: { label: '转账', icon: 'arrow-right-arrow-left', isPositive: false },
  stake: { label: '质押', icon: 'lock', isPositive: false },
  redeem: { label: '赎回', icon: 'unlock', isPositive: true },
  reward: { label: '奖励', icon: 'gift', isPositive: true },
  c2c_buy: { label: 'C2C买入', icon: 'cart-shopping', isPositive: true },
  c2c_sell: { label: 'C2C卖出', icon: 'tag', isPositive: false },
  airdrop: { label: '空投', icon: 'parachute-box', isPositive: true },
  admin_deposit: { label: '后台充值', icon: 'plus-circle', isPositive: true },
  admin_deduct: { label: '后台扣减', icon: 'minus-circle', isPositive: false },
};

// 筛选选项
const FILTER_OPTIONS = [
  { key: 'all', label: '全部' },
  { key: 'deposit', label: '充值' },
  { key: 'withdraw', label: '提现' },
  { key: 'transfer', label: '转账' },
  { key: 'stake', label: '质押' },
  { key: 'reward', label: '奖励' },
  { key: 'c2c_buy', label: 'C2C买入' },
  { key: 'c2c_sell', label: 'C2C卖出' },
];

export default function TransactionsScreen() {
  const { theme, isDark } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { isAuthenticated } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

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

  const getTypeConfig = (type: string) => {
    return TRANSACTION_TYPE_MAP[type] || { label: type, icon: 'circle', isPositive: false };
  };

  const getTypeIconStyle = (type: string) => {
    const styleMap: Record<string, any> = {
      deposit: styles.typeIconDeposit,
      withdraw: styles.typeIconWithdraw,
      transfer: styles.typeIconTransfer,
      stake: styles.typeIconStake,
      reward: styles.typeIconReward,
      redeem: styles.typeIconReward,
      c2c_buy: styles.typeIconDeposit,
      c2c_sell: styles.typeIconWithdraw,
      airdrop: styles.typeIconReward,
      admin_deposit: styles.typeIconDeposit,
      admin_deduct: styles.typeIconWithdraw,
    };
    return styleMap[type] || styles.typeIconDefault;
  };

  const formatAmount = (amount: string, type: string) => {
    const config = getTypeConfig(type);
    const prefix = config.isPositive ? '+' : '-';
    return `${prefix}${Math.abs(parseFloat(amount)).toFixed(4)}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <Screen backgroundColor={theme.backgroundRoot} statusBarStyle={isDark ? 'light' : 'dark'}>
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="lock" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>请先登录</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor={theme.backgroundRoot} statusBarStyle={isDark ? 'light' : 'dark'}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* 标题 */}
        <View style={styles.header}>
          <ThemedText variant="h2" color={theme.textPrimary}>
            交易记录
          </ThemedText>
        </View>

        {/* 筛选栏 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContainer}
        >
          {FILTER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.filterButton,
                activeFilter === option.key && styles.filterButtonActive,
              ]}
              onPress={() => setActiveFilter(option.key)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  activeFilter === option.key && styles.filterButtonTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 交易列表 */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome6 name="receipt" size={48} color={theme.textMuted} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>暂无交易记录</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {transactions.map((tx) => {
              const typeConfig = getTypeConfig(tx.type);
              return (
                <View key={tx.id} style={styles.transactionCard}>
                  <View style={styles.transactionHeader}>
                    <View style={styles.typeContainer}>
                      <View style={[styles.typeIcon, getTypeIconStyle(tx.type)]}>
                        <FontAwesome6
                          name={typeConfig.icon as any}
                          size={16}
                          color={typeConfig.isPositive ? theme.success : theme.error}
                        />
                      </View>
                      <Text style={styles.typeText}>{typeConfig.label}</Text>
                    </View>
                    <Text
                      style={[
                        styles.amountText,
                        typeConfig.isPositive ? styles.amountPositive : styles.amountNegative,
                      ]}
                    >
                      {formatAmount(tx.amount, tx.type)} {tx.token_symbol}
                    </Text>
                  </View>

                  <View style={styles.transactionBody}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>时间</Text>
                      <Text style={styles.detailValue}>{formatDate(tx.created_at)}</Text>
                    </View>
                    {tx.note && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>备注</Text>
                        <Text style={styles.detailValue}>{tx.note}</Text>
                      </View>
                    )}
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>状态</Text>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>
                          {tx.status === 'completed' ? '已完成' : tx.status === 'pending' ? '处理中' : '失败'}
                        </Text>
                      </View>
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
