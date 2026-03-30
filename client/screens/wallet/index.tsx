import React, { useMemo, useState, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { walletApi, assetApi, priceApi, type Wallet, type Asset, type TokenPrice } from '@/services/api';
import { createStyles } from './styles';
import { showAlert } from '@/utils/alert';

type ImportType = 'mnemonic' | 'private_key';

export default function WalletScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  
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

  // 计算总资产
  const totalBalance = assets.reduce((sum, asset) => {
    const price = prices.find(p => p.token_symbol === asset.token_symbol);
    const balance = parseFloat(asset.balance) || 0;
    const value = balance * (price ? parseFloat(price.price_usd) : 0);
    return sum + value;
  }, 0);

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
        setExportedMnemonic(result.data.wallet.mnemonic || '');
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
    if (!modalPassword.trim() || modalPassword.length < 6) {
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
            resetForm();
            loadData();
          }}
        ]);
      } else {
        showAlert('导入失败', result.error || '请检查输入');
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
          showAlert('导出失败', result.error || '密码错误');
        }
      } else {
        const result = await walletApi.exportPrivateKey(modalPassword);
        if (result.success && result.data) {
          setExportedMnemonic('');
          setExportedPrivateKey(result.data.private_key);
          setShowExportModal(false);
          setShowResultModal(true);
        } else {
          showAlert('导出失败', result.error || '密码错误');
        }
      }
    } catch (error: any) {
      showAlert('导出失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
      setModalPassword('');
    }
  };

  const resetForm = () => {
    setModalMnemonic('');
    setModalPrivateKey('');
    setModalPassword('');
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
            <FontAwesome6 name="wallet" size={40} color="#00F0FF" />
          </View>
          <ThemedText variant="h3" style={{ color: '#EAEAEA', marginBottom: 12 }}>
            创建钱包
          </ThemedText>
          <ThemedText variant="body" style={{ color: '#555570', marginBottom: 32, textAlign: 'center' }}>
            创建新钱包或导入已有钱包
          </ThemedText>
          
          <TouchableOpacity 
            style={styles.primaryActionBtn} 
            onPress={() => setShowCreateModal(true)}
          >
            <LinearGradient
              colors={['#00F0FF', '#BF00FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryActionBtn}
            >
              <ThemedText style={styles.primaryActionBtnText}>创建钱包</ThemedText>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionBtn, { marginTop: 16 }]} 
            onPress={() => { setImportType('mnemonic'); setShowImportModal(true); }}
          >
            <ThemedText style={styles.actionBtnText}>导入钱包</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Create Modal */}
        <Modal visible={showCreateModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText style={styles.modalTitle}>创建钱包</ThemedText>
              <ThemedText style={styles.modalWarning}>⚠️ 请设置支付密码用于保护您的资产</ThemedText>
              <TextInput
                style={styles.modalInput}
                placeholder="输入支付密码（至少6位）"
                placeholderTextColor="#555570"
                value={modalPassword}
                onChangeText={setModalPassword}
                secureTextEntry
              />
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.modalCancelBtn}
                  onPress={() => { setShowCreateModal(false); setModalPassword(''); }}
                >
                  <ThemedText style={styles.modalCancelBtnText}>取消</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.modalConfirmBtn}
                  onPress={handleCreateWallet}
                  disabled={submitting}
                >
                  <LinearGradient
                    colors={['#00F0FF', '#BF00FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.modalConfirmBtn}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#0A0A0F" />
                    ) : (
                      <ThemedText style={styles.modalConfirmBtnText}>创建</ThemedText>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Import Modal */}
        <Modal visible={showImportModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxHeight: '85%' }]}>
              <ThemedText style={styles.modalTitle}>导入钱包</ThemedText>
              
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
                  placeholder="输入助记词（空格分隔）"
                  placeholderTextColor="#555570"
                  value={modalMnemonic}
                  onChangeText={setModalMnemonic}
                  multiline
                  autoCapitalize="none"
                />
              ) : (
                <TextInput
                  style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                  placeholder="输入私钥（Hex格式）"
                  placeholderTextColor="#555570"
                  value={modalPrivateKey}
                  onChangeText={setModalPrivateKey}
                  autoCapitalize="none"
                />
              )}
              
              <TextInput
                style={styles.modalInput}
                placeholder="设置支付密码（至少6位）"
                placeholderTextColor="#555570"
                value={modalPassword}
                onChangeText={setModalPassword}
                secureTextEntry
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.modalCancelBtn}
                  onPress={() => { setShowImportModal(false); resetForm(); }}
                >
                  <ThemedText style={styles.modalCancelBtnText}>取消</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.modalConfirmBtn}
                  onPress={handleImportWallet}
                  disabled={submitting}
                >
                  <LinearGradient
                    colors={['#00F0FF', '#BF00FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.modalConfirmBtn}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#0A0A0F" />
                    ) : (
                      <ThemedText style={styles.modalConfirmBtnText}>导入</ThemedText>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Result Modal */}
        <Modal visible={showResultModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText style={styles.modalTitle}>钱包创建成功</ThemedText>
              <ThemedText style={styles.modalWarning}>⚠️ 请务必备份助记词，丢失将无法恢复！</ThemedText>
              <View style={styles.resultBox}>
                <ThemedText style={styles.resultLabel}>助记词</ThemedText>
                <ThemedText style={styles.resultText}>{exportedMnemonic}</ThemedText>
              </View>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={closeResultModal}>
                <LinearGradient
                  colors={['#00F0FF', '#BF00FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalConfirmBtn}
                >
                  <ThemedText style={styles.modalConfirmBtnText}>我已备份</ThemedText>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Header */}
        <View style={styles.heroHeader}>
          <ThemedText style={styles.heroLabel}>WALLET</ThemedText>
          <ThemedText style={styles.heroTitle}>我的钱包</ThemedText>
          <LinearGradient
            colors={['#00F0FF', '#BF00FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.heroGradient}
          />
        </View>

        {/* Wallet Card */}
        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <View style={styles.walletIconContainer}>
              <FontAwesome6 name="wallet" size={22} color="#00F0FF" />
            </View>
            <View style={styles.walletInfo}>
              <ThemedText style={styles.walletLabel}>ADDRESS</ThemedText>
              <ThemedText style={styles.walletAddress}>
                {primaryWallet?.address.slice(0, 8)}...{primaryWallet?.address.slice(-6)}
              </ThemedText>
            </View>
            <TouchableOpacity 
              style={styles.copyBtn}
              onPress={() => showAlert('复制成功', primaryWallet?.address)}
            >
              <FontAwesome6 name="copy" size={16} color="#00F0FF" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.scanLine} />
          
          <ThemedText style={styles.walletBalance}>
            ${totalBalance.toFixed(2)}
          </ThemedText>
          <ThemedText style={styles.walletBalanceUsd}>总资产估值 (USD)</ThemedText>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => {}}
            >
              <ThemedText style={styles.actionBtnText}>收款</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryActionBtn}>
              <LinearGradient
                colors={['#00F0FF', '#BF00FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryActionBtn}
              >
                <ThemedText style={styles.primaryActionBtnText}>转账</ThemedText>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Divider */}
        <LinearGradient
          colors={['transparent', 'rgba(0,240,255,0.3)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.divider}
        />

        {/* Management Section */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>钱包管理</ThemedText>
        </View>
        
        <View style={styles.managementCard}>
          {hasMnemonic && (
            <TouchableOpacity 
              style={styles.managementItem}
              onPress={() => { setExportType('mnemonic'); setModalPassword(''); setShowExportModal(true); }}
            >
              <View style={styles.managementIcon}>
                <FontAwesome6 name="key" size={18} color="#00F0FF" />
              </View>
              <View style={styles.managementInfo}>
                <ThemedText style={styles.managementTitle}>导出助记词</ThemedText>
                <ThemedText style={styles.managementDesc}>备份您的助记词</ThemedText>
              </View>
              <FontAwesome6 name="chevron-right" size={12} color="#555570" />
            </TouchableOpacity>
          )}
          
          {hasMnemonic && <View style={styles.managementDivider} />}
          
          <TouchableOpacity 
            style={styles.managementItem}
            onPress={() => { setExportType('private_key'); setModalPassword(''); setShowExportModal(true); }}
          >
            <View style={styles.managementIcon}>
              <FontAwesome6 name="lock" size={18} color="#00F0FF" />
            </View>
            <View style={styles.managementInfo}>
              <ThemedText style={styles.managementTitle}>导出私钥</ThemedText>
              <ThemedText style={styles.managementDesc}>查看您的私钥</ThemedText>
            </View>
            <FontAwesome6 name="chevron-right" size={12} color="#555570" />
          </TouchableOpacity>
          
          <View style={styles.managementDivider} />
          
          <TouchableOpacity 
            style={styles.managementItem}
            onPress={() => { setImportType('mnemonic'); resetForm(); setShowImportModal(true); }}
          >
            <View style={styles.managementIcon}>
              <FontAwesome6 name="download" size={18} color="#00F0FF" />
            </View>
            <View style={styles.managementInfo}>
              <ThemedText style={styles.managementTitle}>导入钱包</ThemedText>
              <ThemedText style={styles.managementDesc}>助记词或私钥导入</ThemedText>
            </View>
            <FontAwesome6 name="chevron-right" size={12} color="#555570" />
          </TouchableOpacity>
        </View>

        {/* Assets Section */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>资产列表</ThemedText>
        </View>

        {assets.length > 0 ? (
          assets.map((asset) => {
            const price = prices.find(p => p.token_symbol === asset.token_symbol);
            const balance = parseFloat(asset.balance) || 0;
            const value = balance * (price ? parseFloat(price.price_usd) : 0);

            return (
              <View key={asset.id} style={styles.assetItem}>
                <View style={styles.assetIcon}>
                  <FontAwesome6 
                    name={asset.token_symbol === 'BTC' ? 'bitcoin' : asset.token_symbol === 'ETH' ? 'ethereum' : 'coins'} 
                    size={20} 
                    color="#00F0FF" 
                  />
                </View>
                <View style={styles.assetInfo}>
                  <ThemedText style={styles.assetSymbol}>{asset.token_symbol}</ThemedText>
                  <ThemedText style={styles.assetName}>
                    {asset.token_symbol === 'ARA' ? 'Ara Token' : asset.token_symbol}
                  </ThemedText>
                </View>
                <View style={styles.assetBalance}>
                  <ThemedText style={styles.assetAmount}>{balance.toFixed(4)}</ThemedText>
                  <ThemedText style={styles.assetValue}>${value.toFixed(2)}</ThemedText>
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyAssets}>
            <FontAwesome6 name="coins" size={24} color="#555570" />
            <ThemedText style={{ color: '#555570', marginTop: 12 }}>暂无资产</ThemedText>
          </View>
        )}
      </ScrollView>

      {/* Export Modal */}
      <Modal visible={showExportModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ThemedText style={styles.modalTitle}>
              {exportType === 'mnemonic' ? '导出助记词' : '导出私钥'}
            </ThemedText>
            <ThemedText style={styles.modalWarning}>⚠️ 请确保周围环境安全，防止泄露</ThemedText>
            <TextInput
              style={styles.modalInput}
              placeholder="输入支付密码"
              placeholderTextColor="#555570"
              value={modalPassword}
              onChangeText={setModalPassword}
              secureTextEntry
            />
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelBtn}
                onPress={() => { setShowExportModal(false); setModalPassword(''); }}
              >
                <ThemedText style={styles.modalCancelBtnText}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                onPress={handleExport}
                disabled={submitting}
              >
                <LinearGradient
                  colors={['#00F0FF', '#BF00FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalConfirmBtn}
                >
                  {submitting ? (
                    <ActivityIndicator color="#0A0A0F" />
                  ) : (
                    <ThemedText style={styles.modalConfirmBtnText}>导出</ThemedText>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Import Modal */}
      <Modal visible={showImportModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <ThemedText style={styles.modalTitle}>导入钱包</ThemedText>
            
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
                placeholder="输入助记词（空格分隔）"
                placeholderTextColor="#555570"
                value={modalMnemonic}
                onChangeText={setModalMnemonic}
                multiline
                autoCapitalize="none"
              />
            ) : (
              <TextInput
                style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                placeholder="输入私钥（Hex格式）"
                placeholderTextColor="#555570"
                value={modalPrivateKey}
                onChangeText={setModalPrivateKey}
                autoCapitalize="none"
              />
            )}
            
            <TextInput
              style={styles.modalInput}
              placeholder="输入支付密码（至少6位）"
              placeholderTextColor="#555570"
              value={modalPassword}
              onChangeText={setModalPassword}
              secureTextEntry
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalCancelBtn}
                onPress={() => { setShowImportModal(false); resetForm(); }}
              >
                <ThemedText style={styles.modalCancelBtnText}>取消</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmBtn}
                onPress={handleImportWallet}
                disabled={submitting}
              >
                <LinearGradient
                  colors={['#00F0FF', '#BF00FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalConfirmBtn}
                >
                  {submitting ? (
                    <ActivityIndicator color="#0A0A0F" />
                  ) : (
                    <ThemedText style={styles.modalConfirmBtnText}>导入</ThemedText>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Result Modal */}
      <Modal visible={showResultModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ThemedText style={styles.modalTitle}>
              {exportedMnemonic ? '助记词' : '私钥'}
            </ThemedText>
            <ThemedText style={styles.modalWarning}>⚠️ 请务必备份，丢失将无法恢复！</ThemedText>
            <View style={styles.resultBox}>
              <ThemedText style={styles.resultLabel}>
                {exportedMnemonic ? '助记词' : '私钥'}
              </ThemedText>
              <ThemedText style={styles.resultText}>
                {exportedMnemonic || exportedPrivateKey}
              </ThemedText>
            </View>
            <TouchableOpacity style={styles.modalConfirmBtn} onPress={closeResultModal}>
              <LinearGradient
                colors={['#00F0FF', '#BF00FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalConfirmBtn}
              >
                <ThemedText style={styles.modalConfirmBtnText}>我已备份</ThemedText>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
