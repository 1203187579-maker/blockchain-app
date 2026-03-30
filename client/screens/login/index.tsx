import React, { useMemo, useState } from 'react';
import { 
  View, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { showAlert } from '@/utils/alert';

type WalletMode = 'select' | 'create' | 'import' | 'backup';

export default function LoginScreen() {
  const { theme } = useTheme();
  const router = useSafeRouter();
  const { walletCreate, walletImport } = useAuth();
  
  const [mode, setMode] = useState<WalletMode>('select');
  const [mnemonic, setMnemonic] = useState('');
  const [importMnemonic, setImportMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [importType, setImportType] = useState<'mnemonic' | 'privateKey'>('mnemonic');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [backupConfirmChecked, setBackupConfirmChecked] = useState(false);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleCreateWallet = async () => {
    setError('');
    if (password.length < 6) {
      setError('密码至少6位');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次密码不一致');
      return;
    }
    setSubmitting(true);
    
    try {
      const result = await walletCreate(password, referralCode || undefined);
      if (result.success && result.mnemonic) {
        setMnemonic(result.mnemonic);
        setMode('backup');
      } else {
        setError(result.error || '创建钱包失败');
      }
    } catch (err: any) {
      setError(err.message || '创建失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackupConfirm = () => {
    if (!backupConfirmChecked) {
      showAlert('提示', '请确认已安全备份助记词');
      return;
    }
    router.replace('/');
  };

  const handleImport = async () => {
    setError('');
    const key = importType === 'mnemonic' ? importMnemonic : privateKey;
    if (!key.trim()) {
      setError(importType === 'mnemonic' ? '请输入助记词' : '请输入私钥');
      return;
    }
    if (!password.trim()) {
      setError('请输入钱包密码');
      return;
    }
    setSubmitting(true);
    try {
      const result = await walletImport({
        mnemonic: importType === 'mnemonic' ? importMnemonic : undefined,
        private_key: importType === 'privateKey' ? privateKey : undefined,
        password,
      });
      if (result.success) {
        router.replace('/');
      } else {
        setError(result.error || '导入失败');
      }
    } catch (err: any) {
      setError(err.message || '导入失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#000000" />
      
      {mode === 'select' && (
        <View style={styles.selectContainer}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <FontAwesome6 name="rocket" size={40} color={theme.primary} />
            </View>
            <ThemedText variant="h2" color={theme.textPrimary} style={styles.logoText}>
              BoostAra
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              区块链钱包 · DeFi质押 · C2C交易
            </ThemedText>
          </View>

          <View style={styles.buttonGroup}>
            <TouchableOpacity 
              style={styles.primaryButton} 
              activeOpacity={0.7}
              onPress={() => setMode('create')}
            >
              <FontAwesome6 name="plus-circle" size={20} color="#000" style={styles.buttonIcon} />
              <ThemedText variant="smallMedium" color="#000">创建新钱包</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton} 
              activeOpacity={0.7}
              onPress={() => setMode('import')}
            >
              <FontAwesome6 name="arrow-right-to-bracket" size={20} color={theme.primary} style={styles.buttonIcon} />
              <ThemedText variant="smallMedium" color={theme.primary}>导入已有钱包</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {mode === 'create' && (
        <ScrollView style={styles.formScroll} contentContainerStyle={styles.formContainer}>
          <View style={styles.headerBar}>
            <TouchableOpacity onPress={() => setMode('select')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <FontAwesome6 name="arrow-left" size={20} color={theme.textPrimary} />
            </TouchableOpacity>
            <ThemedText variant="title" color={theme.textPrimary}>创建钱包</ThemedText>
            <View style={{ width: 20 }} />
          </View>

          <View style={styles.formCard}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="设置密码（至少6位）"
                placeholderTextColor={theme.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="确认密码"
                placeholderTextColor={theme.textMuted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="推荐码（选填）"
                placeholderTextColor={theme.textMuted}
                value={referralCode}
                onChangeText={setReferralCode}
                autoCapitalize="characters"
              />
            </View>

            {error ? <ThemedText variant="caption" color={theme.error}>{error}</ThemedText> : null}

            <TouchableOpacity 
              style={[styles.primaryButton, submitting && styles.buttonDisabled]} 
              activeOpacity={0.7}
              onPress={handleCreateWallet}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#000" />
              ) : (
                <ThemedText variant="smallMedium" color="#000">创建钱包</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {mode === 'backup' && (
        <View style={styles.backupContainer}>
          <View style={styles.headerBar}>
            <TouchableOpacity onPress={() => setMode('select')}>
              <FontAwesome6 name="arrow-left" size={20} color={theme.textPrimary} />
            </TouchableOpacity>
            <ThemedText variant="title" color={theme.textPrimary}>备份助记词</ThemedText>
            <View style={{ width: 20 }} />
          </View>

          <View style={styles.mnemonicCard}>
            <ThemedText variant="caption" color={theme.textMuted} style={{marginBottom: 16}}>
              请安全备份助记词
            </ThemedText>
            <View style={styles.mnemonicWords}>
              {mnemonic.split(' ').map((word, index) => (
                <View key={index} style={styles.wordChip}>
                  <ThemedText variant="caption" color={theme.textMuted}>{index + 1}.</ThemedText>
                  <ThemedText variant="smallMedium" color={theme.textPrimary}>{word}</ThemedText>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity 
            style={styles.checkboxRow} 
            activeOpacity={0.7}
            onPress={() => setBackupConfirmChecked(!backupConfirmChecked)}
          >
            <View style={[styles.checkbox, backupConfirmChecked && styles.checkboxChecked]}>
              {backupConfirmChecked && <FontAwesome6 name="check" size={12} color="#000" />}
            </View>
            <ThemedText variant="small" color={theme.textSecondary}>我已安全备份助记词</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.primaryButton, !backupConfirmChecked && styles.buttonDisabled]} 
            activeOpacity={0.7}
            onPress={handleBackupConfirm}
          >
            <ThemedText variant="smallMedium" color="#000">进入钱包</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {mode === 'import' && (
        <ScrollView style={styles.formScroll} contentContainerStyle={styles.formContainer}>
          <View style={styles.headerBar}>
            <TouchableOpacity onPress={() => setMode('select')}>
              <FontAwesome6 name="arrow-left" size={20} color={theme.textPrimary} />
            </TouchableOpacity>
            <ThemedText variant="title" color={theme.textPrimary}>导入钱包</ThemedText>
            <View style={{ width: 20 }} />
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tab, importType === 'mnemonic' && styles.tabActive]}
              onPress={() => setImportType('mnemonic')}
            >
              <ThemedText variant="smallMedium" color={importType === 'mnemonic' ? theme.primary : theme.textMuted}>
                助记词
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, importType === 'privateKey' && styles.tabActive]}
              onPress={() => setImportType('privateKey')}
            >
              <ThemedText variant="smallMedium" color={importType === 'privateKey' ? theme.primary : theme.textMuted}>
                私钥
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.formCard}>
            {importType === 'mnemonic' ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="请输入12个助记词，用空格分隔"
                placeholderTextColor={theme.textMuted}
                value={importMnemonic}
                onChangeText={setImportMnemonic}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            ) : (
              <TextInput
                style={styles.input}
                placeholder="请输入私钥"
                placeholderTextColor={theme.textMuted}
                value={privateKey}
                onChangeText={setPrivateKey}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="钱包密码"
              placeholderTextColor={theme.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <ThemedText variant="caption" color={theme.error}>{error}</ThemedText> : null}

            <TouchableOpacity 
              style={[styles.primaryButton, submitting && styles.buttonDisabled]}
              activeOpacity={0.7}
              onPress={handleImport}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#000" />
              ) : (
                <ThemedText variant="smallMedium" color="#000">导入钱包</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  selectContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(245,158,11,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    marginBottom: 8,
  },
  buttonGroup: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#1F2937',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  formScroll: {
    flex: 1,
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  formCard: {
    gap: 16,
  },
  inputWrapper: {
    marginBottom: 0,
  },
  input: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#FFFFFF',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: 'rgba(245,158,11,0.2)',
  },
  backupContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  mnemonicCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  mnemonicWords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#F59E0B',
  },
});
