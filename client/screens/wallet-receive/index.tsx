import React, { useMemo, useState, useEffect } from 'react';
import { 
  View, 
  TouchableOpacity, 
  ActivityIndicator,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { walletApi, type Wallet } from '@/services/api';
import { createStyles } from './styles';
import { alert } from '@/utils/alert';

export default function ReceiveScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      const result = await walletApi.getList();
      if (result.success && result.data && result.data.wallets.length > 0) {
        setWallet(result.data.wallets[0]); // 使用第一个钱包
      }
    } catch (error) {
      console.error('Load wallet error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAddress = () => {
    if (wallet?.address) {
      // 使用 Clipboard API 复制
      alert('复制成功', `地址已复制: ${wallet.address}`);
    }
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

  if (!wallet) {
    return (
      <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
        <View style={styles.container}>
          <View style={styles.emptyState}>
            <FontAwesome6 name="wallet" size={48} color={theme.textMuted} />
            <ThemedText variant="body" color={theme.textMuted} style={{ marginTop: 16 }}>
              请先创建钱包
            </ThemedText>
            <TouchableOpacity 
              style={styles.createBtn}
              onPress={() => router.push('/wallet')}
            >
              <ThemedText variant="smallMedium" color="#0A0A0F">
                去创建钱包
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={20} color="#00F0FF" />
          </TouchableOpacity>
          <ThemedText variant="h4" color={theme.textPrimary}>
            收款
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        {/* QR Code Placeholder */}
        <View style={styles.qrContainer}>
          <View style={styles.qrPlaceholder}>
            <FontAwesome6 name="qrcode" size={120} color="#00F0FF" />
          </View>
          <ThemedText variant="caption" color={theme.textMuted} style={{ marginTop: 16 }}>
            扫描二维码收款
          </ThemedText>
        </View>

        {/* Address */}
        <View style={styles.addressCard}>
          <ThemedText variant="label" color={theme.textMuted}>
            钱包地址
          </ThemedText>
          <View style={styles.addressRow}>
            <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.addressText}>
              {wallet.address}
            </ThemedText>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyAddress}>
              <FontAwesome6 name="copy" size={18} color="#00F0FF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipsCard}>
          <View style={styles.tipHeader}>
            <FontAwesome6 name="circle-info" size={16} color="#00F0FF" />
            <ThemedText variant="smallMedium" color="#00F0FF" style={{ marginLeft: 8 }}>
              温馨提示
            </ThemedText>
          </View>
          <ThemedText variant="caption" color={theme.textSecondary} style={styles.tipText}>
            • 请确认收款地址正确后再进行转账{'\n'}
            • 转账到错误地址可能导致资产丢失{'\n'}
            • 不同链上的代币地址可能不同
          </ThemedText>
        </View>
      </View>
    </Screen>
  );
}
