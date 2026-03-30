import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Platform,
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

type ImportType = 'mnemonic' | 'private_key';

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
  const [showExportModal, setShowExportModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  
  // 表单状态
  const [modalPassword, setModalPassword] = useState('');
  const [modalMnemonic, setModalMnemonic] = useState('');
  const [modalPrivateKey, setModalPrivateKey] = useState('');
  const [importType, setImportType] = useState<ImportType>('mnemonic');
  const [exportType, setExportType] = useState<'mnemonic' | 'private_key'>('mnemonic');
  const [submitting, setSubmitting] = useState(false);
  
  // 导出结果
  const [exportedMnemonic, setExportedMnemonic] = useState('');
  const [exportedPrivateKey, setExportedPrivateKey] = useState('');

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
  const hasMnemonic = primaryWallet?.has_mnemonic !== false;

  const handleCreateWallet = async () => {
    if (!modalPassword.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }
    if (modalPassword.length < 6) {
      showAlert('错误', '支付密码至少6位');
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.create(modalPassword);
      if (result.success && result.data) {
        const mnemonic = result.data.wallet.mnemonic;
        setExportedMnemonic(mnemonic || '');
        setExportedPrivateKey('');
        setShowCreateModal(false);
        setShowResultModal(true);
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
    if (importType === 'mnemonic' && !modalMnemonic.trim()) {
      showAlert('错误', '请输入助记词');
      return;
    }
    if (importType === 'private_key' && !modalPrivateKey.trim()) {
      showAlert('错误', '请输入私钥');
      return;
    }
    if (!modalPassword.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }
    if (modalPassword.length < 6) {
      showAlert('错误', '支付密码至少6位');
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.import({
        mnemonic: importType === 'mnemonic' ? modalMnemonic.trim() : undefined,
        private_key: importType === 'private_key' ? modalPrivateKey.trim() : undefined,
        password: modalPassword,
      });
      if (result.success) {
        showAlert('成功', '钱包导入成功！', [
          { text: '确定', onPress: () => {
            setShowImportModal(false);
            setModalMnemonic('');
            setModalPrivateKey('');
            setModalPassword('');
            loadData();
          }}
        ]);
      } else {
        showAlert('导入失败', result.error || '请检查输入是否正确');
      }
    } catch (error: any) {
      showAlert('导入失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    if (!modalPassword.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }

    setSubmitting(true);
    try {
      if (exportType === 'mnemonic') {
        const result = await walletApi.exportMnemonic(modalPassword);
        if (result.success && result.data) {
          setExportedMnemonic(result.data.mnemonic);
          setExportedPrivateKey('');
          setShowExportModal(false);
          setShowResultModal(true);
        } else {
          showAlert('导出失败', result.error || '请检查密码是否正确');
        }
      } else {
        const result = await walletApi.exportPrivateKey(modalPassword);
        if (result.success && result.data) {
          setExportedMnemonic('');
          setExportedPrivateKey(result.data.private_key);
          setShowExportModal(false);
          setShowResultModal(true);
        } else {
          showAlert('导出失败', result.error || '请检查密码是否正确');
        }
      }
    } catch (error: any) {
      showAlert('导出失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
      setModalPassword('');
    }
  };

  const handleCopyAddress = () => {
    if (primaryWallet?.address) {
      showAlert('复制成功', primaryWallet.address);
    }
  };

  const closeResultModal = () => {
    setShowResultModal(false);
    setExportedMnemonic('');
    setExportedPrivateKey('');
    setModalPassword('');
    loadData();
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
            onPress={() => {
              setImportType('mnemonic');
              setShowImportModal(true);
            }}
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
                设置支付密码用于交易确认和导出密钥
              </ThemedText>
              <TextInput
                style={styles.modalInput}
                placeholder="输入支付密码（至少6位）"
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
            <View style={[styles.modalContent, { maxHeight: '80%' }]}>
              <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 20 }}>
                导入钱包
              </ThemedText>
              
              {/* 导入类型切换 */}
              <View style={styles.importTypeTabs}>
                <TouchableOpacity 
                  style={[styles.importTypeTab, importType === 'mnemonic' && styles.importTypeTabActive]}
                  onPress={() => setImportType('mnemonic')}
                >
                  <ThemedText style={importType === 'mnemonic' ? styles.importTypeTextActive : styles.importTypeText}>
                    助记词
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.importTypeTab, importType === 'private_key' && styles.importTypeTabActive]}
                  onPress={() => setImportType('private_key')}
                >
                  <ThemedText style={importType === 'private_key' ? styles.importTypeTextActive : styles.importTypeText}>
                    私钥
                  </ThemedText>
                </TouchableOpacity>
              </View>

              {importType === 'mnemonic' ? (
                <TextInput
                  style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
                  placeholder="输入助记词（用空格分隔）"
                  placeholderTextColor={theme.textMuted}
                  value={modalMnemonic}
                  onChangeText={setModalMnemonic}
                  multiline
                  autoCapitalize="none"
                />
              ) : (
                <TextInput
                  style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                  placeholder="输入私钥（Hex格式，可带0x前缀）"
                  placeholderTextColor={theme.textMuted}
                  value={modalPrivateKey}
                  onChangeText={setModalPrivateKey}
                  autoCapitalize="none"
                />
              )}
              
              <TextInput
                style={styles.modalInput}
                placeholder="设置支付密码（至少6位）"
                placeholderTextColor={theme.textMuted}
                value={modalPassword}
                onChangeText={setModalPassword}
                secureTextEntry
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.modalCancelBtn}
                  onPress={() => { 
                    setShowImportModal(false); 
                    setModalMnemonic(''); 
                    setModalPrivateKey('');
                    setModalPassword(''); 
                  }}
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

        {/* Result Modal */}
        <Modal visible={showResultModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 12 }}>
                钱包创建成功
              </ThemedText>
              <ThemedText variant="body" color="#EF4444" style={{ marginBottom: 16 }}>
                ⚠️ 请务必备份助记词，丢失将无法恢复！
              </ThemedText>
              <View style={styles.resultBox}>
                <ThemedText variant="caption" color={theme.textMuted} style={{ marginBottom: 8 }}>
                  助记词
                </ThemedText>
                <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.resultText}>
                  {exportedMnemonic}
                </ThemedText>
              </View>
              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                onPress={closeResultModal}
              >
                <ThemedText variant="smallMedium" color="#0A0A0F">我已备份，确认</ThemedText>
              </TouchableOpacity>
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

        {/* Export Section */}
        <View style={styles.sectionHeader}>
          <ThemedText variant="label" color={theme.textMuted}>
            钱包管理
          </ThemedText>
        </View>

        <View style={styles.managementCard}>
          {hasMnemonic && (
            <TouchableOpacity 
              style={styles.managementItem}
              onPress={() => {
                setExportType('mnemonic');
                setModalPassword('');
                setShowExportModal(true);
              }}
            >
              <View style={styles.managementIcon}>
                <FontAwesome6 name="key" size={18} color="#00F0FF" />
              </View>
              <View style={styles.managementInfo}>
                <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                  导出助记词
                </ThemedText>
                <ThemedText variant="caption" color={theme.textMuted}>
                  查看并备份您的助记词
                </ThemedText>
              </View>
              <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.managementItem}
            onPress={() => {
              setExportType('private_key');
              setModalPassword('');
              setShowExportModal(true);
            }}
          >
            <View style={styles.managementIcon}>
              <FontAwesome6 name="lock" size={18} color="#00F0FF" />
            </View>
            <View style={styles.managementInfo}>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                导出私钥
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                查看并备份您的私钥
              </ThemedText>
            </View>
            <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} />
          </TouchableOpacity>

          <View style={styles.managementDivider} />

          <TouchableOpacity 
            style={styles.managementItem}
            onPress={() => {
              setImportType('mnemonic');
              setModalMnemonic('');
              setModalPrivateKey('');
              setModalPassword('');
              setShowImportModal(true);
            }}
          >
            <View style={styles.managementIcon}>
              <FontAwesome6 name="download" size={18} color="#00F0FF" />
            </View>
            <View style={styles.managementInfo}>
              <ThemedText variant="bodyMedium" color={theme.textPrimary}>
                导入钱包
              </ThemedText>
              <ThemedText variant="caption" color={theme.textMuted}>
                通过助记词或私钥导入
              </ThemedText>
            </View>
            <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} />
          </TouchableOpacity>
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

      {/* Export Modal */}
      <Modal visible={showExportModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 12 }}>
              {exportType === 'mnemonic' ? '导出助记词' : '导出私钥'}
            </ThemedText>
            <ThemedText variant="caption" color="#EF4444" style={{ marginBottom: 16 }}>
              ⚠️ 请确保周围环境安全，防止泄露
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
                onPress={() => { setShowExportModal(false); setModalPassword(''); }}
              >
                <ThemedText variant="smallMedium" color={theme.textMuted}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                onPress={handleExport}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#0A0A0F" />
                ) : (
                  <ThemedText variant="smallMedium" color="#0A0A0F">确认导出</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Import Wallet Modal */}
      <Modal visible={showImportModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 20 }}>
              导入钱包
            </ThemedText>
            
            {/* 导入类型切换 */}
            <View style={styles.importTypeTabs}>
              <TouchableOpacity 
                style={[styles.importTypeTab, importType === 'mnemonic' && styles.importTypeTabActive]}
                onPress={() => setImportType('mnemonic')}
              >
                <ThemedText style={importType === 'mnemonic' ? styles.importTypeTextActive : styles.importTypeText}>
                  助记词
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.importTypeTab, importType === 'private_key' && styles.importTypeTabActive]}
                onPress={() => setImportType('private_key')}
              >
                <ThemedText style={importType === 'private_key' ? styles.importTypeTextActive : styles.importTypeText}>
                  私钥
                </ThemedText>
              </TouchableOpacity>
            </View>

            {importType === 'mnemonic' ? (
              <TextInput
                style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
                placeholder="输入助记词（用空格分隔）"
                placeholderTextColor={theme.textMuted}
                value={modalMnemonic}
                onChangeText={setModalMnemonic}
                multiline
                autoCapitalize="none"
              />
            ) : (
              <TextInput
                style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                placeholder="输入私钥（Hex格式，可带0x前缀）"
                placeholderTextColor={theme.textMuted}
                value={modalPrivateKey}
                onChangeText={setModalPrivateKey}
                autoCapitalize="none"
              />
            )}
            
            <TextInput
              style={styles.modalInput}
              placeholder="输入支付密码（至少6位）"
              placeholderTextColor={theme.textMuted}
              value={modalPassword}
              onChangeText={setModalPassword}
              secureTextEntry
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelBtn}
                onPress={() => { 
                  setShowImportModal(false); 
                  setModalMnemonic(''); 
                  setModalPrivateKey('');
                  setModalPassword(''); 
                }}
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

      {/* Result Modal */}
      <Modal visible={showResultModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ThemedText variant="h4" color={theme.textPrimary} style={{ marginBottom: 12 }}>
              {exportedMnemonic ? '助记词' : '私钥'}
            </ThemedText>
            <ThemedText variant="body" color="#EF4444" style={{ marginBottom: 16 }}>
              ⚠️ 请务必备份，丢失将无法恢复！
            </ThemedText>
            <View style={styles.resultBox}>
              <ThemedText variant="caption" color={theme.textMuted} style={{ marginBottom: 8 }}>
                {exportedMnemonic ? '助记词' : '私钥'}
              </ThemedText>
              <ThemedText variant="bodyMedium" color={theme.textPrimary} style={styles.resultText}>
                {exportedMnemonic || exportedPrivateKey}
              </ThemedText>
            </View>
            <TouchableOpacity 
              style={styles.modalConfirmBtn}
              onPress={closeResultModal}
            >
              <ThemedText variant="smallMedium" color="#0A0A0F">我已备份，确认</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
