import React, { useMemo, useState, useEffect } from 'react';
import { 
  View, 
  TouchableOpacity, 
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { assetApi, priceApi, type Asset, type TokenPrice } from '@/services/api';
import { showAlert, alert } from '@/utils/alert';
import { createStyles } from './styles';

const TOKENS = ['USDT', 'BTC', 'ETH', 'PLATFORM'];

export default function SendScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const router = useSafeRouter();
  
  const [assets, setAssets] = useState<Asset[]>([]);
  const [prices, setPrices] = useState<TokenPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState('USDT');
  const [password, setPassword] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [assetsResult, pricesResult] = await Promise.all([
        assetApi.getList(),
        priceApi.getAll(),
      ]);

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
  };

  const currentAsset = assets.find(a => a.token_symbol === selectedToken);
  const currentPrice = prices.find(p => p.token_symbol === selectedToken);
  const balance = currentAsset ? parseFloat(currentAsset.balance) : 0;
  const usdValue = parseFloat(amount || '0') * (currentPrice ? parseFloat(currentPrice.price_usd) : 0);

  const handleSend = async () => {
    if (!toAddress.trim()) {
      showAlert('错误', '请输入收款地址');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      showAlert('错误', '请输入有效金额');
      return;
    }
    if (parseFloat(amount) > balance) {
      showAlert('错误', '余额不足');
      return;
    }
    if (!password.trim()) {
      showAlert('错误', '请输入支付密码');
      return;
    }

    setSubmitting(true);
    try {
      const result = await assetApi.transfer({
        to_address: toAddress,
        amount: amount,
        token_symbol: selectedToken,
        password: password,
      });

      if (result.success) {
        showAlert('成功', '转账已提交', [
          { text: '确定', onPress: () => router.back() }
        ]);
      } else {
        showAlert('转账失败', result.error || '请稍后重试');
      }
    } catch (error: any) {
      showAlert('转账失败', error.message || '网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMax = () => {
    if (currentAsset) {
      setAmount(currentAsset.balance);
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

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <ScrollView 
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <FontAwesome6 name="arrow-left" size={20} color="#00F0FF" />
          </TouchableOpacity>
          <ThemedText variant="h4" color={theme.textPrimary}>
            转账
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        {/* Token Selector */}
        <View style={styles.section}>
          <ThemedText variant="label" color={theme.textMuted}>
            选择代币
          </ThemedText>
          <View style={styles.tokenSelector}>
            {TOKENS.map((token) => {
              const asset = assets.find(a => a.token_symbol === token);
              const isSelected = selectedToken === token;
              
              return (
                <TouchableOpacity
                  key={token}
                  style={[styles.tokenBtn, isSelected && styles.tokenBtnActive]}
                  onPress={() => setSelectedToken(token)}
                >
                  <FontAwesome6 
                    name={
                      token === 'BTC' ? 'bitcoin' : 
                      token === 'ETH' ? 'ethereum' : 
                      'coins'
                    } 
                    size={16} 
                    color={isSelected ? '#00F0FF' : theme.textMuted} 
                  />
                  <ThemedText 
                    variant="smallMedium" 
                    color={isSelected ? '#00F0FF' : theme.textMuted}
                    style={{ marginLeft: 6 }}
                  >
                    {token}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Address Input */}
        <View style={styles.section}>
          <ThemedText variant="label" color={theme.textMuted}>
            收款地址
          </ThemedText>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="输入或粘贴钱包地址"
              placeholderTextColor={theme.textMuted}
              value={toAddress}
              onChangeText={setToAddress}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.scanBtn}>
              <FontAwesome6 name="qrcode" size={18} color="#00F0FF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount Input */}
        <View style={styles.section}>
          <View style={styles.amountHeader}>
            <ThemedText variant="label" color={theme.textMuted}>
              转账金额
            </ThemedText>
            <TouchableOpacity onPress={handleMax}>
              <ThemedText variant="labelSmall" color="#00F0FF">
                全部
              </ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.amountWrapper}>
            <TextInput
              style={styles.amountInput}
              placeholder="0.0000"
              placeholderTextColor={theme.textMuted}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
            />
            <ThemedText variant="h4" color={theme.textPrimary}>
              {selectedToken}
            </ThemedText>
          </View>
          <View style={styles.amountInfo}>
            <ThemedText variant="caption" color={theme.textMuted}>
              可用余额: {balance.toFixed(4)} {selectedToken}
            </ThemedText>
            <ThemedText variant="caption" color={theme.textSecondary}>
              ≈ ${usdValue.toFixed(2)}
            </ThemedText>
          </View>
        </View>

        {/* Password Input */}
        <View style={styles.section}>
          <ThemedText variant="label" color={theme.textMuted}>
            支付密码
          </ThemedText>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="输入支付密码"
              placeholderTextColor={theme.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSend}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#0A0A0F" />
          ) : (
            <ThemedText variant="smallMedium" color="#0A0A0F">
              确认转账
            </ThemedText>
          )}
        </TouchableOpacity>
      </View>
    </Screen>
  );
}
