import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { createStyles } from './styles';

const MENU_ITEMS = [
  { icon: 'wallet', label: '我的钱包', route: '/wallet' },
  { icon: 'book-open', label: 'ARA帮助中心', route: '/education' },
  { icon: 'clock-rotate-left', label: '交易记录', route: '/transactions' },
  { icon: 'users', label: '团队管理', route: '/team' },
  { icon: 'gift', label: '奖励中心', route: '/rewards' },
  { icon: 'gear', label: '设置', route: '/settings' },
  { icon: 'headset', label: '帮助中心', route: '/help' },
];

export default function ProfileScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  const { user, referralStats, isLoading: authLoading, logout, refreshUser } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  // 如果未登录，跳转到登录页
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    setRefreshing(false);
  };

  const handleCopyReferralCode = () => {
    if (user?.referral_code) {
      Alert.alert('复制成功', `推荐码: ${user.referral_code}`);
    }
  };

  const handleKYC = () => {
    if (user?.is_kyc_verified) {
      Alert.alert('提示', '您已完成KYC认证');
    } else {
      router.push('/kyc');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      '退出登录',
      '确定要退出登录吗？',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const handleMenuPress = (route: string) => {
    if (route === '/education') {
      router.push('/education');
    } else {
      Alert.alert('功能开发中', '该功能正在开发中，敬请期待');
    }
  };

  if (authLoading) {
    return (
      <Screen backgroundColor="#000000" statusBarStyle="light">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      </Screen>
    );
  }

  if (!user) {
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
        {/* Header */}
        <View style={styles.header}>
          <ThemedText variant="h3" style={styles.headerTitle}>
            我的
          </ThemedText>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <FontAwesome6 name="user" size={32} color="#F59E0B" />
          </View>
          <ThemedText variant="title" style={styles.nickname}>
            {user.nickname || '用户'}
          </ThemedText>
          <ThemedText variant="small" style={styles.phone}>
            {user.wallet_address || user.phone || '用户'}
          </ThemedText>
          <TouchableOpacity style={styles.referralCode} onPress={handleCopyReferralCode}>
            <ThemedText variant="smallMedium" style={styles.referralCodeText}>
              推荐码: {user.referral_code}
            </ThemedText>
            <FontAwesome6 name="copy" size={12} color="#F59E0B" />
          </TouchableOpacity>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <ThemedText variant="smallMedium" style={styles.statsTitle}>
            推广统计
          </ThemedText>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText variant="stat" style={styles.statValue}>
                {referralStats?.direct_count || 0}
              </ThemedText>
              <ThemedText variant="caption" style={styles.statLabel}>
                直推人数
              </ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText variant="stat" style={styles.statValue}>
                {referralStats?.team_count || 0}
              </ThemedText>
              <ThemedText variant="caption" style={styles.statLabel}>
                团队人数
              </ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText variant="stat" style={[styles.statValue, { color: '#10B981' }]}>
                {referralStats?.total_reward || '0'}
              </ThemedText>
              <ThemedText variant="caption" style={styles.statLabel}>
                总收益
              </ThemedText>
            </View>
          </View>
        </View>

        {/* KYC Status */}
        <View style={styles.menuSection}>
          <ThemedText variant="caption" style={styles.sectionTitle}>
            认证状态
          </ThemedText>
          <TouchableOpacity style={styles.menuItem} onPress={handleKYC}>
            <View style={styles.menuIcon}>
              <FontAwesome6 
                name={user.is_kyc_verified ? 'shield-check' : 'shield-halved'} 
                size={18} 
                color={user.is_kyc_verified ? '#22C55E' : '#F59E0B'} 
              />
            </View>
            <ThemedText variant="smallMedium" style={styles.menuText}>
              KYC认证
            </ThemedText>
            <View style={[styles.kycBadge, !user.is_kyc_verified && styles.kycBadgePending]}>
              <FontAwesome6 
                name={user.is_kyc_verified ? 'check' : 'clock'} 
                size={10} 
                color={user.is_kyc_verified ? '#22C55E' : '#F59E0B'} 
              />
              <ThemedText 
                variant="tiny" 
                style={[styles.kycBadgeText, !user.is_kyc_verified && styles.kycBadgeTextPending]}
              >
                {user.is_kyc_verified ? '已认证' : '未认证'}
              </ThemedText>
            </View>
          </TouchableOpacity>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <ThemedText variant="caption" style={styles.sectionTitle}>
            功能菜单
          </ThemedText>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity 
              key={item.route} 
              style={styles.menuItem}
              onPress={() => handleMenuPress(item.route)}
            >
              <View style={styles.menuIcon}>
                <FontAwesome6 name={item.icon as any} size={18} color="#F59E0B" />
              </View>
              <ThemedText variant="smallMedium" style={styles.menuText}>
                {item.label}
              </ThemedText>
              <FontAwesome6 name="chevron-right" size={14} color="#6B7280" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <ThemedText variant="smallMedium" style={styles.logoutButtonText}>
            退出登录
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}
