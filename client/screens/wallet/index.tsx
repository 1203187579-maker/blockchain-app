import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { walletApi, assetApi, priceApi, type Wallet, type Asset, type TokenPrice } from '@/services/api';
import { createStyles } from './styles';
import { showAlert, alert, confirm } from '@/utils/alert';

export default function WalletScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [prices, setPrices] = useState<TokenPrice[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal 状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [modalPassword, setModalPassword] = useState('');
  const [modalMnemonic, setModalMnemonic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mnemonicBackup, setMnemonicBackup] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [walletsResult, assetsResult, pricesResult] = await Promise.all([
        walletApi.getList(),
        assetApi.getList(),
        priceApi.getAll(),
      ]);

      if (walletsResult.success && walletsResult.data) {
        setWallets(walletsResult.data.wallets);
      }
      if (assetsResult.success && assetsResult.data) {
        setAssets(assetsResult.data.assets);
      }
      if (pricesResult.success && pricesResult.data) {
        setPrices(pricesResult.data.prices);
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

  const primaryWallet = wallets.find(w => w.is_primary) || wallets[0];
  const hasWallet = wallets.length > 0;

  const handleCreateWallet = async () => {
    if (!modalPassword.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.create(modalPassword);
      if (result.success && result.data) {
        setMnemonicBackup(result.data.wallet.mnemonic || null);
        showAlert('成功', '钱包创建成功！请务必保存助记词', [
          { text: '确定', onPress: () => {
            setShowCreateModal(false);
            setModalPassword('');
            loadData();
          }}
        ]);
      } else {
        showAlert('创建失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      showAlert('创建失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportWallet = async () => {
    if (!modalMnemonic.trim()) {
      showAlert('错误', '请输入助记词');
      return;
    }
    if (!modalPassword.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.import({
        mnemonic: modalMnemonic,
        password: modalPassword,
      });
      if (result.success) {
        showAlert('成功', '钱包导入成功！', [
          { text: '确定', onPress: () => {
            setShowImportModal(false);
            setModalMnemonic('');
            setModalPassword('');
            loadData();
          }}
        ]);
      } else {
        showAlert('导入失败', result.error || '请检查助记词是否正确');
      }
    } catch (error: any) {
      showAlert('导入失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAddress = () => {
    if (primaryWallet?.address) {
      showAlert('复制成功', primaryWallet.address);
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

  // 无钱包状态
  if (!hasWallet) {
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
          <TouchableOpacity 
            style={[styles.actionBtn, { marginBottom: 16 }]} 
            onPress={() => setShowCreateModal(true)}
          >
            <ThemedText variant="smallMedium" color="#0A0A0F">
              创建钱包
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.secondaryBtn]} 
            onPress={() => setShowImportModal(true)}
          >
            <ThemedText variant="smallMedium" color="#00F0FF">
              导入钱包
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Create Wallet Modal */}
        <Modal visible={showCreateModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 20 }}>
                创建钱包
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted} style={{ marginBottom: 16 }}>
                设置支付密码用于交易确认
              </ThemedText>
              <TextInput
                style={styles.modalInput}
                placeholder="输入支付密码"
                placeholderTextColor={theme.textMuted}
                value={modalPassword}
                onChangeText={setModalPassword}
                secureTextEntry
              />
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.modalCancelBtn}
                  onPress={() => { setShowCreateModal(false); setModalPassword(''); }}
                >
                  <ThemedText variant="smallMedium" color={theme.textMuted}>取消</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.modalConfirmBtn}
                  onPress={handleCreateWallet}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#0A0A0F" />
                  ) : (
                    <ThemedText variant="smallMedium" color="#0A0A0F">确认创建</ThemedText>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Import Wallet Modal */}
        <Modal visible={showImportModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 20 }}>
                导入钱包
              </ThemedText>
              <TextInput
                style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
                placeholder="输入助记词（用空格分隔）"
                placeholderTextColor={theme.textMuted}
                value={modalMnemonic}
                onChangeText={setModalMnemonic}
                multiline
              />
              <TextInput
                style={styles.modalInput}
                placeholder="设置支付密码"
                placeholderTextColor={theme.textMuted}
                value={modalPassword}
                onChangeText={setModalPassword}
                secureTextEntry
              />
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.modalCancelBtn}
                  onPress={() => { setShowImportModal(false); setModalMnemonic(''); setModalPassword(''); }}
                >
                  <ThemedText variant="smallMedium" color={theme.textMuted}>取消</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.modalConfirmBtn}
                  onPress={handleImportWallet}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#0A0A0F" />
                  ) : (
                    <ThemedText variant="smallMedium" color="#0A0A0F">确认导入</ThemedText>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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

        {/* Wallet card */}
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
                {primaryWallet?.address}
              </ThemedText>
            </View>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyAddress}>
              <FontAwesome6 name="copy" size={18} color="#00F0FF" />
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => router.push('/wallet-receive')}
            >
              <ThemedText variant="smallMedium" color="#0A0A0F">
                收款
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionBtn, styles.secondaryBtn]}
              onPress={() => router.push('/wallet-send')}
            >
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

        {assets.length > 0 ? assets.map((asset) => {
          const price = prices.find(p => p.token_symbol === asset.token_symbol);
          const balance = parseFloat(asset.balance);
          const value = balance * (price ? parseFloat(price.price_usd) : 0);

          return (
            <View key={asset.id} style={styles.assetItem}>
              <View style={styles.assetIcon}>
                <FontAwesome6 
                  name={
                    asset.token_symbol === 'BTC' ? 'bitcoin' : 
                    asset.token_symbol === 'ETH' ? 'ethereum' : 
                    'coins'
                  } 
                  size={18} 
                  color="#00F0FF" 
                />
              </View>
              <View style={styles.assetInfo}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  {asset.token_symbol}
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted}>
                  {asset.token_symbol === 'BTC' ? 'Bitcoin' : 
                   asset.token_symbol === 'ETH' ? 'Ethereum' : 
                   asset.token_symbol === 'USDT' ? 'Tether' : 
                   'Platform Token'}
                </ThemedText>
              </View>
              <View style={styles.assetBalance}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  {balance.toFixed(4)}
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted}>
                  ${value.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          );
        }) : (
          <View style={styles.emptyAssets}>
            <ThemedText variant="body" color={theme.textMuted}>
              暂无资产
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
