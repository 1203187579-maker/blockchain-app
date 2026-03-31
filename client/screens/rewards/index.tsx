import React, { useMemo, useState, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/contexts/AuthContext';
import { getBaseUrl } from '@/services/api';
import { createStyles } from './styles';

type RewardRecord = {
  id: string;
  amount: string;
  level: number;
  source_type: string;
  created_at: string;
  from_user?: {
    id: string;
    phone?: string;
    nickname?: string;
  };
};

export default function RewardsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState('0');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const baseUrl = getBaseUrl();
      
      const response = await fetch(`${baseUrl}/api/v1/referral/rewards`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        setRewards(data.data?.rewards || []);
        setTotalAmount(data.data?.total_amount || '0');
      }
    } catch (error) {
      console.error('Load rewards error:', error);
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

  const getSourceTypeLabel = (type: string) => {
    switch (type) {
      case 'stake':
        return '质押奖励';
      case 'c2c':
        return '交易奖励';
      default:
        return type;
    }
  };

  if (authLoading || loading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <FontAwesome6 name="chevron-left" size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText variant="h3" style={styles.headerTitle}>
            {t('profile.referralRewards')}
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        {/* Total Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalIcon}>
            <FontAwesome6 name="coins" size={24} color="#F59E0B" />
          </View>
          <ThemedText variant="caption" style={styles.totalLabel}>
            累计推广收益
          </ThemedText>
          <ThemedText variant="statLarge" style={styles.totalValue}>
            ${parseFloat(totalAmount).toFixed(2)}
          </ThemedText>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText variant="stat" style={styles.statValue}>
              {rewards.length}
            </ThemedText>
            <ThemedText variant="caption" style={styles.statLabel}>
              收益次数
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText variant="stat" style={[styles.statValue, { color: '#10B981' }]}>
              ${rewards.length > 0 ? (parseFloat(totalAmount) / rewards.length).toFixed(2) : '0.00'}
            </ThemedText>
            <ThemedText variant="caption" style={styles.statLabel}>
              平均收益
            </ThemedText>
          </View>
        </View>

        {/* Rewards List */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="smallMedium" style={styles.sectionTitle}>
            收益记录
          </ThemedText>
        </View>

        {rewards.length > 0 ? (
          rewards.map((reward) => (
            <View key={reward.id} style={styles.rewardItem}>
              <View style={styles.rewardIcon}>
                <FontAwesome6 
                  name={reward.source_type === 'stake' ? 'lock' : 'arrow-right-arrow-left'} 
                  size={16} 
                  color="#F59E0B" 
                />
              </View>
              <View style={styles.rewardInfo}>
                <View style={styles.rewardHeader}>
                  <ThemedText variant="smallMedium" style={styles.rewardTitle}>
                    {getSourceTypeLabel(reward.source_type)}
                  </ThemedText>
                  <View style={styles.levelBadge}>
                    <ThemedText variant="tiny" style={styles.levelText}>
                      L{reward.level}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText variant="caption" style={styles.rewardFrom}>
                  来自: {reward.from_user?.nickname || reward.from_user?.phone?.slice(-4) || '用户'}
                </ThemedText>
                <ThemedText variant="tiny" style={styles.rewardDate}>
                  {new Date(reward.created_at).toLocaleString()}
                </ThemedText>
              </View>
              <ThemedText variant="smallMedium" style={styles.rewardAmount}>
                +${parseFloat(reward.amount).toFixed(4)}
              </ThemedText>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome6 name="gift" size={32} color="#6B7280" />
            <ThemedText variant="small" style={styles.emptyText}>
              暂无收益记录
            </ThemedText>
            <ThemedText variant="caption" style={styles.emptyHint}>
              邀请好友质押或交易可获得收益
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
