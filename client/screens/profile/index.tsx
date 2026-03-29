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
import { referralApi } from '@/services/api';
import { createStyles } from './styles';

const MENU_ITEMS = [
  { icon: 'wallet', label: '我的钱包', route: '/wallet' },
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
    // 检查路由是否存在，如果不存在则显示提示
    Alert.alert('功能开发中', '该功能正在开发中，敬请期待');
  };

  if (authLoading) {
    return (
      <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#00F0FF" />
        </View>
      </Screen>
    );
  }

  if (!user) {
    return null;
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
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <FontAwesome6 name="user" size={32} color="#00F0FF" />
          </View>
          <ThemedText variant="h4" color={theme.textPrimary} style={styles.nickname}>
            {user.nickname || '用户'}
          </ThemedText>
          <ThemedText variant="body" color={theme.textSecondary}>
            {user.phone}
          </ThemedText>
          <View style={styles.referralCode}>
            <ThemedText variant="caption" color={theme.textMuted}>
              推荐码:
            </ThemedText>
            <ThemedText variant="bodyMedium" color="#00F0FF">
              {user.referral_code}
            </ThemedText>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyReferralCode}>
              <FontAwesome6 name="copy" size={14} color="#00F0FF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <ThemedText variant="stat" color={theme.textPrimary}>
              {referralStats?.direct_count || 0}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              直推人数
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText variant="stat" color={theme.textPrimary}>
              {referralStats?.team_count || 0}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              团队人数
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText variant="stat" color="#00FF88">
              {referralStats?.total_reward || '0'}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              总收益
            </ThemedText>
          </View>
        </View>

        {/* KYC Card */}
        <View style={styles.kycCard}>
          <View style={styles.kycStatus}>
            <View style={[styles.kycIcon, user.is_kyc_verified ? styles.kycVerified : styles.kycPending]}>
              <FontAwesome6 
                name={user.is_kyc_verified ? 'shield-check' : 'shield-halved'} 
                size={20} 
                color={user.is_kyc_verified ? '#00FF88' : '#FFB800'} 
              />
            </View>
            <View>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                KYC 认证
              </ThemedText>
              <ThemedText 
                variant="caption" 
                color={user.is_kyc_verified ? '#00FF88' : '#FFB800'}
              >
                {user.is_kyc_verified ? '已认证' : '未认证'}
              </ThemedText>
            </View>
          </View>
          {!user.is_kyc_verified && (
            <TouchableOpacity style={styles.kycButton} onPress={handleKYC}>
              <ThemedText variant="smallMedium" color="#0A0A0F">
                立即认证
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {/* Referral Card */}
        <View style={styles.referralCard}>
          <ThemedText variant="label" color={theme.textMuted}>
            推广收益
          </ThemedText>
          <View style={styles.referralStats}>
            <View style={styles.referralStat}>
              <ThemedText variant="stat" color="#00F0FF">
                {referralStats?.level || 1}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                当前级别
              </ThemedText>
            </View>
            <View style={styles.referralStat}>
              <ThemedText variant="stat" color={theme.textPrimary}>
                S{referralStats?.level || 1}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                级别名称
              </ThemedText>
            </View>
            <View style={styles.referralStat}>
              <ThemedText variant="stat" color="#00FF88">
                +{referralStats?.total_reward || '0'}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                累计奖励
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <ThemedText variant="label" color={theme.textMuted} style={styles.menuTitle}>
            功能菜单
          </ThemedText>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity 
              key={item.route} 
              style={styles.menuItem}
              onPress={() => handleMenuPress(item.route)}
            >
              <View style={styles.menuIcon}>
                <FontAwesome6 name={item.icon as any} size={18} color="#00F0FF" />
              </View>
              <View style={styles.menuContent}>
                <ThemedText variant="body" color={theme.textPrimary}>
                  {item.label}
                </ThemedText>
              </View>
              <View style={styles.menuArrow}>
                <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <ThemedText variant="smallMedium" color="#FF003C">
            退出登录
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}
