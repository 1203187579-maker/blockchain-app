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
  { key: 'stake', label: '质押' },
  { key: 'reward', label: '奖励' },
  { key: 'transfer', label: '转账' },
  { key: 'deposit', label: '充值' },
  { key: 'withdraw', label: '提现' },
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
    const num = Math.abs(parseFloat(amount));
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`;
    }
    return num.toFixed(4);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `今天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + 
           ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const getIconColor = (type: string) => {
    const config = getTypeConfig(type);
    return config.isPositive ? '#22C55E' : '#EF4444';
  };

  if (!isAuthenticated) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="lock" size={48} color="#6B7280" />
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
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#F59E0B"
          />
        }
      >
        {/* 标题 */}
        <View style={styles.header}>
          <ThemedText variant="h2" style={{ color: '#FFFFFF' }}>
            交易记录
          </ThemedText>
        </View>

        {/* 筛选栏 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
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
            <ActivityIndicator size="large" color="#F59E0B" />
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome6 name="receipt" size={48} color="#6B7280" style={styles.emptyIcon} />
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
                      <View style={[styles.typeIconWrap, getTypeIconStyle(tx.type)]}>
                        <FontAwesome6
                          name={typeConfig.icon as any}
                          size={18}
                          color={getIconColor(tx.type)}
                        />
                      </View>
                      <View style={styles.typeInfo}>
                        <Text style={styles.typeText}>{typeConfig.label}</Text>
                        <Text style={styles.dateText}>{formatDate(tx.created_at)}</Text>
                      </View>
                    </View>
                    <View style={styles.amountSection}>
                      <Text
                        style={[
                          styles.amountText,
                          typeConfig.isPositive ? styles.amountPositive : styles.amountNegative,
                        ]}
                      >
                        {typeConfig.isPositive ? '+' : '-'}{formatAmount(tx.amount, tx.type)}
                      </Text>
                      <Text style={styles.tokenText}>{tx.token_symbol}</Text>
                    </View>
                  </View>

                  <View style={styles.statusBadge}>
                    <Text style={styles.noteText}>
                      {tx.note || '交易完成'}
                    </Text>
                    <Text style={styles.statusText}>
                      {tx.status === 'completed' ? '已完成' : tx.status === 'pending' ? '处理中' : '失败'}
                    </Text>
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
