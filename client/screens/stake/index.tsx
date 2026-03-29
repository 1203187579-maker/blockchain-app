import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  type DimensionValue,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { stakeApi, type StakeRecord } from '@/services/api';
import { createStyles } from './styles';

interface StakeConfig {
  stake_type: string;
  daily_rate: string;
  duration_days: number | null;
  min_amount: string;
}

export default function StakeScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  
  const [config, setConfig] = useState<StakeConfig[]>([]);
  const [records, setRecords] = useState<StakeRecord[]>([]);
  const [pendingRewards, setPendingRewards] = useState('0');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'my' | 'new'>('my');
  
  // Modal 状态
  const [showStakeModal, setShowStakeModal] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('flexible');
  const [stakeAmount, setStakeAmount] = useState('');
  const [stakePassword, setStakePassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [configResult, recordsResult, rewardsResult] = await Promise.all([
        stakeApi.getConfig(),
        stakeApi.getRecords(),
        stakeApi.getPendingRewards(),
      ]);

      if (configResult.success && configResult.data) {
        setConfig(configResult.data.config);
      }
      if (recordsResult.success && recordsResult.data) {
        setRecords(recordsResult.data.records);
      }
      if (rewardsResult.success && rewardsResult.data) {
        setPendingRewards(rewardsResult.data.total);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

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

  const totalStaked = records
    .filter(r => r.status === 'active')
    .reduce((sum, r) => sum + parseFloat(r.amount), 0);

  const totalRewards = records
    .reduce((sum, r) => sum + parseFloat(r.total_reward), 0);

  const handleOpenStakeModal = (type: string) => {
    setSelectedType(type);
    setStakeAmount('');
    setStakePassword('');
    setShowStakeModal(true);
  };

  const handleStake = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) {
      Alert.alert('错误', '请输入有效金额');
      return;
    }
    if (!stakePassword.trim()) {
      Alert.alert('错误', '请输入支付密码');
      return;
    }

    setSubmitting(true);
    try {
      const result = await stakeApi.stake({
        amount: stakeAmount,
        stake_type: selectedType as 'flexible' | 'fixed_180' | 'fixed_360',
        password: stakePassword,
      });

      if (result.success) {
        Alert.alert('成功', '质押成功！');
        setShowStakeModal(false);
        loadData();
      } else {
        Alert.alert('质押失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      Alert.alert('质押失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimRewards = async () => {
    if (parseFloat(pendingRewards) <= 0) {
      Alert.alert('提示', '暂无可领取收益');
      return;
    }

    setSubmitting(true);
    try {
      const result = await stakeApi.claim();
      if (result.success) {
        Alert.alert('成功', `已领取 ${result.data?.claimed_amount || pendingRewards} PLATFORM`);
        loadData();
      } else {
        Alert.alert('领取失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      Alert.alert('领取失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeem = async (recordId: string) => {
    Alert.alert(
      '赎回确认',
      '确定要赎回该质押吗？活期质押可随时赎回，定期质押需到期后赎回。',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          onPress: async () => {
            try {
              const result = await stakeApi.redeem(recordId, '');
              if (result.success) {
                Alert.alert('成功', '赎回成功！');
                loadData();
              } else {
                Alert.alert('赎回失败', result.error || '请稍后重试');
              }
            } catch (error: any) {
              Alert.alert('赎回失败', error.message || '网络错误');
            }
          }
        }
      ]
    );
  };

  const getStakeTypeName = (type: string) => {
    switch (type) {
      case 'flexible': return '活期质押';
      case 'fixed_180': return '180天定期';
      case 'fixed_360': return '360天定期';
      default: return type;
    }
  };

  const getStakeConfigRate = (type: string) => {
    const cfg = config.find(c => c.stake_type === type);
    return cfg?.daily_rate || '0';
  };

  const getStakeConfigMinAmount = (type: string) => {
    const cfg = config.find(c => c.stake_type === type);
    return cfg?.min_amount || '100';
  };

  const renderStakeCard = (stake: StakeRecord) => {
    const isFixed = stake.stake_type !== 'flexible';
    const progressWidth: DimensionValue = '50%'; // 简化进度计算
    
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
                {getStakeTypeName(stake.stake_type)}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                日利率 {stake.daily_rate}
              </ThemedText>
            </View>
          </View>
          <ThemedText 
            variant="captionMedium" 
            color={stake.status === 'active' ? '#00FF88' : theme.textMuted}
          >
            {stake.status === 'active' ? 'ACTIVE' : 'REDEEMED'}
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
              +{stake.total_reward}
            </ThemedText>
          </View>
        </View>

        {stake.status === 'active' && !isFixed && (
          <TouchableOpacity 
            style={styles.redeemBtn}
            onPress={() => handleRedeem(stake.id)}
          >
            <ThemedText variant="smallMedium" color="#00F0FF">
              赎回
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderStakeOption = (type: string) => {
    const name = getStakeTypeName(type);
    const rate = getStakeConfigRate(type);
    const minAmount = getStakeConfigMinAmount(type);
    
    return (
      <View key={type} style={styles.stakeOptionCard}>
        <View style={styles.stakeOptionHeader}>
          <View>
            <ThemedText variant="h4" color={theme.textPrimary}>
              {name}
            </ThemedText>
            <ThemedText variant="caption" color={theme.textMuted}>
              Min. {minAmount} PLATFORM
            </ThemedText>
          </View>
          <View style={styles.rateDisplay}>
            <ThemedText variant="stat" color="#00F0FF" style={styles.rateValue}>
              {rate}
            </ThemedText>
            <ThemedText variant="caption" color={theme.textMuted}>
              DAILY RATE
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.stakeButton}
          onPress={() => handleOpenStakeModal(type)}
        >
          <ThemedText variant="smallMedium" color="#0A0A0F">
            立即质押
          </ThemedText>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#00F0FF" />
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
          <TouchableOpacity style={styles.claimButton} onPress={handleClaimRewards}>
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
            {records.length > 0 ? (
              records.map(renderStakeCard)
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
            {['flexible', 'fixed_180', 'fixed_360'].map(renderStakeOption)}
          </View>
        )}
      </ScrollView>

      {/* Stake Modal */}
      <Modal visible={showStakeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 20 }}>
              {getStakeTypeName(selectedType)}
            </ThemedText>
            
            <ThemedText variant="label" color={theme.textMuted}>
              质押金额 (PLATFORM)
            </ThemedText>
            <TextInput
              style={styles.modalInput}
              placeholder={`最小 ${getStakeConfigMinAmount(selectedType)}`}
              placeholderTextColor={theme.textMuted}
              value={stakeAmount}
              onChangeText={setStakeAmount}
              keyboardType="decimal-pad"
            />

            <ThemedText variant="label" color={theme.textMuted}>
              支付密码
            </ThemedText>
            <TextInput
              style={styles.modalInput}
              placeholder="输入支付密码"
              placeholderTextColor={theme.textMuted}
              value={stakePassword}
              onChangeText={setStakePassword}
              secureTextEntry
            />

            <View style={styles.modalInfo}>
              <ThemedText variant="caption" color={theme.textMuted}>
                日利率: {getStakeConfigRate(selectedType)}
              </ThemedText>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelBtn}
                onPress={() => setShowStakeModal(false)}
              >
                <ThemedText variant="smallMedium" color={theme.textMuted}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                onPress={handleStake}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#0A0A0F" />
                ) : (
                  <ThemedText variant="smallMedium" color="#0A0A0F">确认质押</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
