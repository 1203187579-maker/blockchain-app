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
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { createStyles } from './styles';
import { confirm, alert } from '@/utils/alert';

const MENU_ITEMS = [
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
      alert('复制成功', `推荐码: ${user.referral_code}`);
    }
  };

  const handleKYC = () => {
    if (user?.is_kyc_verified) {
      alert('提示', '您已完成KYC认证');
    } else {
      router.push('/kyc');
    }
  };

  const handleWalletPress = () => {
    router.push('/wallet');
  };

  const handleLogout = () => {
    confirm(
      '退出登录',
      '确定要退出登录吗？',
      async () => {
        await logout();
        router.replace('/login');
      },
      undefined,
      '确定',
      '取消',
      true
    );
  };

  const handleMenuPress = (route: string) => {
    if (route === '/education') {
      router.push('/education');
    } else {
      alert('功能开发中', '该功能正在开发中，敬请期待');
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

        {/* Asset Management Card - 替换原用户信息区域 */}
        <TouchableOpacity style={styles.assetCard} onPress={handleWalletPress}>
          <View style={styles.assetHeader}>
            <View style={styles.assetIcon}>
              <FontAwesome6 name="wallet" size={24} color="#F59E0B" />
            </View>
            <View style={styles.assetInfo}>
              <ThemedText variant="smallMedium" style={styles.assetLabel}>
                资产管理
              </ThemedText>
              <ThemedText variant="tiny" style={styles.assetAddress}>
                {user.wallet_address ? `${user.wallet_address.slice(0, 6)}...${user.wallet_address.slice(-4)}` : '未绑定钱包'}
              </ThemedText>
            </View>
            <FontAwesome6 name="chevron-right" size={16} color="#6B7280" />
          </View>
          <View style={styles.assetRow}>
            <View style={styles.assetItem}>
              <ThemedText variant="caption" style={styles.assetItemLabel}>推荐码</ThemedText>
              <TouchableOpacity onPress={handleCopyReferralCode} style={styles.referralRow}>
                <ThemedText variant="smallMedium" style={styles.referralCodeText}>{user.referral_code}</ThemedText>
                <FontAwesome6 name="copy" size={12} color="#F59E0B" />
              </TouchableOpacity>
            </View>
            <View style={styles.assetDivider} />
            <View style={styles.assetItem}>
              <ThemedText variant="caption" style={styles.assetItemLabel}>KYC认证</ThemedText>
              <TouchableOpacity onPress={handleKYC} style={styles.kycRow}>
                <FontAwesome6 
                  name={user.is_kyc_verified ? 'check-circle' : 'clock'} 
                  size={14} 
                  color={user.is_kyc_verified ? '#22C55E' : '#F59E0B'} 
                />
                <ThemedText variant="smallMedium" style={[styles.kycStatusText, user.is_kyc_verified && styles.kycVerified]}>
                  {user.is_kyc_verified ? '已认证' : '未认证'}
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>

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
