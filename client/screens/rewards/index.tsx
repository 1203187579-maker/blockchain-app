import React, { useMemo, useState, useCallback, useEffect } from 'react';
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
import { useAuth } from '@/contexts/AuthContext';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { stakeApi, type RewardRecord } from '@/services/api';
import { createStyles } from './styles';

export default function RewardsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [records, setRecords] = useState<RewardRecord[]>([]);
  const [totalClaimed, setTotalClaimed] = useState('0');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 检查登录状态
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated]);

  const loadData = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    if (!isAuthenticated) return;
    
    try {
      const result = await stakeApi.getRewardRecords(pageNum, 20);
      
      if (result.success && result.data) {
        if (append) {
          setRecords(prev => [...prev, ...(result.data?.records || [])]);
        } else {
          setRecords(result.data.records || []);
          setTotalClaimed(result.data.totalClaimed || '0');
        }
        setHasMore((result.data.records || []).length >= 20);
      }
    } catch (error) {
      console.error('Load rewards error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setPage(1);
      loadData(1, false);
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await loadData(1, false);
  }, [loadData]);

  const onLoadMore = useCallback(async () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    await loadData(nextPage, true);
  }, [hasMore, loading, page, loadData]);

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
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 50;
          if (isCloseToBottom) {
            onLoadMore();
          }
        }}
        scrollEventThrottle={400}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText variant="h3" style={styles.headerTitle}>
            收益明细
          </ThemedText>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <ThemedText variant="caption" style={styles.statsLabel}>
            累计领取收益
          </ThemedText>
          <ThemedText variant="stat" style={styles.statsValue}>
            +{parseFloat(totalClaimed).toFixed(4)} ARA
          </ThemedText>
        </View>

        {/* Records List */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="title" style={styles.sectionTitle}>
            领取记录
          </ThemedText>
        </View>

        {records.length > 0 ? records.map((record) => (
          <View key={record.id} style={styles.recordCard}>
            <View style={styles.recordRow}>
              <View style={styles.recordLeft}>
                <ThemedText variant="caption" style={styles.recordLabel}>
                  收益日期
                </ThemedText>
                <ThemedText variant="smallMedium" style={styles.recordDate}>
                  {new Date(record.rewardDate).toLocaleDateString('zh-CN')}
                </ThemedText>
              </View>
              <View style={styles.recordRight}>
                <ThemedText variant="bodyMedium" style={styles.recordAmount}>
                  +{parseFloat(record.amount).toFixed(6)}
                </ThemedText>
                <ThemedText variant="caption" style={styles.recordStatus}>
                  已领取
                </ThemedText>
              </View>
            </View>
          </View>
        )) : (
          <View style={styles.emptyState}>
            <FontAwesome6 name="coins" size={40} color="#6B7280" />
            <ThemedText variant="small" style={styles.emptyText}>
              暂无领取记录
            </ThemedText>
          </View>
        )}

        {/* Load More */}
        {records.length > 0 && (
          <View style={styles.footer}>
            <ThemedText variant="caption" style={styles.footerText}>
              {hasMore ? '上滑加载更多' : '已加载全部'}
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
