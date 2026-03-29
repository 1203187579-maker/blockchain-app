import React, { useMemo, useState } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity,
  Alert,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { createStyles } from './styles';

// 模拟钱包数据
const MOCK_WALLET = {
  address: '0x1234...5678abcd',
  hasWallet: true,
};

const MOCK_ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin', balance: '0.12500000', value: '$5,234.56' },
  { symbol: 'ETH', name: 'Ethereum', balance: '2.50000000', value: '$4,125.00' },
  { symbol: 'USDT', name: 'Tether', balance: '1000.00', value: '$1,000.00' },
  { symbol: 'PLATFORM', name: 'Platform Token', balance: '500.00', value: '$125.00' },
];

export default function WalletScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();

  const handleCopyAddress = () => {
    Alert.alert('复制成功', MOCK_WALLET.address);
  };

  const handleCreateWallet = () => {
    Alert.alert('创建钱包', '确定要创建新钱包吗？');
  };

  const handleImportWallet = () => {
    Alert.alert('导入钱包', '请输入助记词或私钥');
  };

  if (!MOCK_WALLET.hasWallet) {
    return (
      <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <FontAwesome6 name="wallet" size={32} color="#00F0FF" />
          </View>
          <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 12 }}>
            创建或导入钱包
          </ThemedText>
          <ThemedText variant="body" color={theme.textMuted} style={{ marginBottom: 32, textAlign: 'center', paddingHorizontal: 32 }}>
            开始管理您的数字资产
          </ThemedText>
          <TouchableOpacity style={[styles.actionBtn, { marginBottom: 16 }]} onPress={handleCreateWallet}>
            <ThemedText variant="smallMedium" color="#0A0A0F">
              创建钱包
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.secondaryBtn]} onPress={handleImportWallet}>
            <ThemedText variant="smallMedium" color="#00F0FF">
              导入钱包
            </ThemedText>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <ThemedView level="root" style={styles.header}>
          <ThemedText variant="h3" color={theme.textPrimary}>
            我的钱包
          </ThemedText>
        </ThemedView>

        {/* Wallet Card */}
        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <View style={styles.walletIcon}>
              <FontAwesome6 name="wallet" size={20} color="#00F0FF" />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText variant="label" color={theme.textMuted}>
                WALLET ADDRESS
              </ThemedText>
              <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.walletAddress}>
                {MOCK_WALLET.address}
              </ThemedText>
            </View>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyAddress}>
              <FontAwesome6 name="copy" size={18} color="#00F0FF" />
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn}>
              <ThemedText variant="smallMedium" color="#0A0A0F">
                收款
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.secondaryBtn]}>
              <ThemedText variant="smallMedium" color="#00F0FF">
                转账
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Assets Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="label" color={theme.textMuted}>
            资产列表
          </ThemedText>
        </View>

        {MOCK_ASSETS.map((asset) => (
          <View key={asset.symbol} style={styles.assetItem}>
            <View style={styles.assetIcon}>
              <FontAwesome6 
                name={asset.symbol === 'BTC' ? 'bitcoin' : asset.symbol === 'ETH' ? 'ethereum' : 'coins'} 
                size={18} 
                color="#00F0FF" 
              />
            </View>
            <View style={styles.assetInfo}>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                {asset.symbol}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                {asset.name}
              </ThemedText>
            </View>
            <View style={styles.assetBalance}>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                {asset.balance}
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                {asset.value}
              </ThemedText>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
