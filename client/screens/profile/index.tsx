import React, { useMemo, useState } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  RefreshControl,
  Alert,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { createStyles } from './styles';

// 模拟用户数据
const MOCK_USER = {
  phone: '138****1234',
  nickname: 'Crypto User',
  referralCode: 'ABC12345',
  isKycVerified: true,
  directCount: 12,
  teamCount: 156,
  totalReward: '1,234.56',
};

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
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 2000);
  };

  const handleCopyReferralCode = () => {
    Alert.alert('复制成功', `推荐码: ${MOCK_USER.referralCode}`);
  };

  const handleKYC = () => {
    if (MOCK_USER.isKycVerified) {
      Alert.alert('提示', '您已完成KYC认证');
    } else {
      router.push('/kyc');
    }
  };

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
            {MOCK_USER.nickname}
          </ThemedText>
          <ThemedText variant="body" color={theme.textSecondary}>
            {MOCK_USER.phone}
          </ThemedText>
          <View style={styles.referralCode}>
            <ThemedText variant="caption" color={theme.textMuted}>
              推荐码:
            </ThemedText>
            <ThemedText variant="bodyMedium" color="#00F0FF">
              {MOCK_USER.referralCode}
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
              {MOCK_USER.directCount}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              直推人数
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText variant="stat" color={theme.textPrimary}>
              {MOCK_USER.teamCount}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              团队人数
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <ThemedText variant="stat" color="#00FF88">
              {MOCK_USER.totalReward}
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              总收益
            </ThemedText>
          </View>
        </View>

        {/* KYC Card */}
        <View style={styles.kycCard}>
          <View style={styles.kycStatus}>
            <View style={[styles.kycIcon, MOCK_USER.isKycVerified ? styles.kycVerified : styles.kycPending]}>
              <FontAwesome6 
                name={MOCK_USER.isKycVerified ? 'shield-check' : 'shield-halved'} 
                size={20} 
                color={MOCK_USER.isKycVerified ? '#00FF88' : '#FFB800'} 
              />
            </View>
            <View>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                KYC 认证
              </ThemedText>
              <ThemedText 
                variant="caption" 
                color={MOCK_USER.isKycVerified ? '#00FF88' : '#FFB800'}
              >
                {MOCK_USER.isKycVerified ? '已认证' : '未认证'}
              </ThemedText>
            </View>
          </View>
          {!MOCK_USER.isKycVerified && (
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
                10
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                可解锁层数
              </ThemedText>
            </View>
            <View style={styles.referralStat}>
              <ThemedText variant="stat" color={theme.textPrimary}>
                S1
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                当前级别
              </ThemedText>
            </View>
            <View style={styles.referralStat}>
              <ThemedText variant="stat" color="#00FF88">
                +{MOCK_USER.totalReward}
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
              onPress={() => router.push(item.route as any)}
            >
              <View style={styles.menuIcon}>
                <FontAwesome6 name={item.icon} size={18} color="#00F0FF" />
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
        <TouchableOpacity style={styles.logoutButton}>
          <ThemedText variant="smallMedium" color="#FF003C">
            退出登录
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}
