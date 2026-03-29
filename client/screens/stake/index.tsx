import React, { useMemo, useState } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  Dimensions,
  type DimensionValue,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { createStyles } from './styles';

const { width } = Dimensions.get('window');

// 模拟数据
const MOCK_STAKES = [
  { 
    id: '1', 
    type: 'flexible', 
    amount: '1000.00', 
    dailyRate: '0.6%', 
    totalReward: '125.50',
    startDate: '2024-01-15',
    status: 'active' 
  },
  { 
    id: '2', 
    type: 'fixed_180', 
    amount: '5000.00', 
    dailyRate: '1.2%', 
    totalReward: '1080.00',
    startDate: '2024-02-01',
    endDate: '2024-07-30',
    progress: 45,
    status: 'active' 
  },
];

const STAKE_OPTIONS = [
  {
    type: 'flexible',
    name: '活期质押',
    rate: '0.6%~1.5%',
    minAmount: '100',
    features: ['随时可赎回', '循环利率', '每日领取收益'],
  },
  {
    type: 'fixed_180',
    name: '180天定期',
    rate: '1.2%',
    minAmount: '100',
    features: ['到期自动赎回', '固定高收益', '到期一次性领取'],
  },
  {
    type: 'fixed_360',
    name: '360天定期',
    rate: '2.0%',
    minAmount: '100',
    features: ['到期自动赎回', '最高收益率', '到期一次性领取'],
  },
];

export default function StakeScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState<'my' | 'new'>('my');
  const [refreshing, setRefreshing] = useState(false);

  const totalStaked = MOCK_STAKES.reduce((sum, s) => sum + parseFloat(s.amount), 0);
  const totalRewards = MOCK_STAKES.reduce((sum, s) => sum + parseFloat(s.totalReward), 0);
  const pendingRewards = '12.50';

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 2000);
  };

  const renderStakeCard = (stake: typeof MOCK_STAKES[0]) => {
    const isFixed = stake.type !== 'flexible';
    const progressWidth: DimensionValue = stake.progress ? `${stake.progress}%` : '0%';
    return (
      <View key={stake.id} style={styles.stakeCard}>
        <View style={styles.stakeHeader}>
          <View style={styles.stakeType}>
            <View style={styles.stakeTypeIcon}>
              <FontAwesome6 
                name={isFixed ? 'lock' : 'unlock'} 
                size={16} 
                color="#00F0FF" 
              />
            </View>
            <View>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                {stake.type === 'flexible' ? '活期质押' : stake.type === 'fixed_180' ? '180天定期' : '360天定期'}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                日利率 {stake.dailyRate}
              </ThemedText>
            </View>
          </View>
          <ThemedText 
            variant="captionMedium" 
            color={stake.status === 'active' ? '#00FF88' : theme.textMuted}
          >
            {stake.status === 'active' ? 'ACTIVE' : 'COMPLETED'}
          </ThemedText>
        </View>

        <View style={styles.stakeInfo}>
          <View style={styles.stakeRow}>
            <ThemedText variant="caption" color={theme.textMuted}>
              STAKE AMOUNT
            </ThemedText>
            <ThemedText variant="bodyMedium" color={theme.textPrimary}>
              {stake.amount} PLATFORM
            </ThemedText>
          </View>
          <View style={styles.stakeRow}>
            <ThemedText variant="caption" color={theme.textMuted}>
              TOTAL REWARDS
            </ThemedText>
            <ThemedText variant="bodyMedium" color="#00FF88">
              +{stake.totalReward}
            </ThemedText>
          </View>
          {isFixed && stake.progress && (
            <>
              <View style={styles.stakeRow}>
                <ThemedText variant="caption" color={theme.textMuted}>
                  PROGRESS
                </ThemedText>
                <ThemedText variant="caption" color={theme.textSecondary}>
                  {stake.progress}%
                </ThemedText>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: progressWidth }]} />
              </View>
            </>
          )}
        </View>
      </View>
    );
  };

  const renderStakeOption = (option: typeof STAKE_OPTIONS[0]) => (
    <View key={option.type} style={styles.stakeOptionCard}>
      <View style={styles.stakeOptionHeader}>
        <View>
          <ThemedText variant="h4" color={theme.textPrimary}>
            {option.name}
          </ThemedText>
          <ThemedText variant="caption" color={theme.textMuted}>
            Min. {option.minAmount} PLATFORM
          </ThemedText>
        </View>
        <View style={styles.rateDisplay}>
          <ThemedText variant="stat" color="#00F0FF" style={styles.rateValue}>
            {option.rate}
          </ThemedText>
          <ThemedText variant="caption" color={theme.textMuted}>
            DAILY RATE
          </ThemedText>
        </View>
      </View>

      <View style={styles.featuresList}>
        {option.features.map((feature, idx) => (
          <View key={idx} style={styles.featureItem}>
            <View style={styles.featureDot} />
            <ThemedText variant="small" color={theme.textSecondary}>
              {feature}
            </ThemedText>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.stakeButton}>
        <ThemedText variant="smallMedium" color="#0A0A0F">
          立即质押
        </ThemedText>
      </TouchableOpacity>
    </View>
  );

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
        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText variant="statLarge" color={theme.textPrimary} style={styles.statValue}>
                {totalStaked.toLocaleString()}
              </ThemedText>
              <ThemedText variant="label" color={theme.textMuted} style={styles.statLabel}>
                TOTAL STAKED
              </ThemedText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <ThemedText variant="statLarge" color="#00FF88" style={styles.statValue}>
                +{totalRewards.toFixed(2)}
              </ThemedText>
              <ThemedText variant="label" color={theme.textMuted} style={styles.statLabel}>
                TOTAL REWARDS
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Pending Rewards */}
        <View style={styles.pendingRewards}>
          <View style={styles.pendingInfo}>
            <ThemedText variant="label" color={theme.textMuted}>
              PENDING REWARDS
            </ThemedText>
            <ThemedText variant="h3" color="#00F0FF">
              +{pendingRewards} PLATFORM
            </ThemedText>
          </View>
          <TouchableOpacity style={styles.claimButton}>
            <ThemedText variant="smallMedium" color="#0A0A0F">
              领取
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabNav}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'my' && styles.tabItemActive]}
            onPress={() => setActiveTab('my')}
          >
            <ThemedText 
              variant="smallMedium" 
              color={activeTab === 'my' ? '#00F0FF' : theme.textMuted}
            >
              我的质押
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'new' && styles.tabItemActive]}
            onPress={() => setActiveTab('new')}
          >
            <ThemedText 
              variant="smallMedium" 
              color={activeTab === 'new' ? '#00F0FF' : theme.textMuted}
            >
              新增质押
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'my' ? (
          <View style={styles.section}>
            {MOCK_STAKES.length > 0 ? (
              MOCK_STAKES.map(renderStakeCard)
            ) : (
              <View style={styles.emptyState}>
                <FontAwesome6 name="coins" size={48} color={theme.textMuted} />
                <ThemedText variant="body" color={theme.textMuted} style={{ marginTop: 16 }}>
                  暂无质押记录
                </ThemedText>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.section}>
            {STAKE_OPTIONS.map(renderStakeOption)}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
