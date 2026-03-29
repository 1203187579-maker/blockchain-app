import React, { useMemo, useState } from 'react';
import { 
  View, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { createStyles } from './styles';

export default function LoginScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { login, register, isLoading } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError('');
    
    // 验证
    if (!phone.trim()) {
      setError('请输入手机号');
      return;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      setError('两次密码不一致');
      return;
    }

    setSubmitting(true);
    try {
      const result = isLogin 
        ? await login(phone, password)
        : await register(phone, password, referralCode || undefined);
      
      if (!result.success) {
        setError(result.error || '操作失败');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen backgroundColor="#0A0A0F" statusBarStyle="light">
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <FontAwesome6 name="wallet" size={40} color="#00F0FF" />
            </View>
            <ThemedText variant="h2" color={theme.textPrimary} style={styles.logoText}>
              PLATFORM
            </ThemedText>
            <ThemedText variant="label" color={theme.textMuted}>
              区块链钱包 · DeFi质押 · C2C交易
            </ThemedText>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            {/* Tab Switch */}
            <View style={styles.tabContainer}>
              <TouchableOpacity 
                style={[styles.tab, isLogin && styles.tabActive]}
                onPress={() => { setIsLogin(true); setError(''); }}
              >
                <ThemedText 
                  variant="smallMedium" 
                  color={isLogin ? '#00F0FF' : theme.textMuted}
                >
                  登录
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, !isLogin && styles.tabActive]}
                onPress={() => { setIsLogin(false); setError(''); }}
              >
                <ThemedText 
                  variant="smallMedium" 
                  color={!isLogin ? '#00F0FF' : theme.textMuted}
                >
                  注册
                </ThemedText>
              </TouchableOpacity>
            </View>

            {/* Input Fields */}
            <View style={styles.inputGroup}>
              <View style={styles.inputWrapper}>
                <FontAwesome6 name="phone" size={16} color={theme.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="手机号"
                  placeholderTextColor={theme.textMuted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputWrapper}>
                <FontAwesome6 name="lock" size={16} color={theme.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="密码"
                  placeholderTextColor={theme.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              {!isLogin && (
                <>
                  <View style={styles.inputWrapper}>
                    <FontAwesome6 name="lock" size={16} color={theme.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="确认密码"
                      placeholderTextColor={theme.textMuted}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry
                      autoCapitalize="none"
                    />
                  </View>

                  <View style={styles.inputWrapper}>
                    <FontAwesome6 name="user-plus" size={16} color={theme.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="推荐码（选填）"
                      placeholderTextColor={theme.textMuted}
                      value={referralCode}
                      onChangeText={setReferralCode}
                      autoCapitalize="characters"
                    />
                  </View>
                </>
              )}
            </View>

            {/* Error Message */}
            {error ? (
              <View style={styles.errorContainer}>
                <FontAwesome6 name="circle-exclamation" size={14} color="#FF003C" />
                <ThemedText variant="caption" color="#FF003C" style={styles.errorText}>
                  {error}
                </ThemedText>
              </View>
            ) : null}

            {/* Submit Button */}
            <TouchableOpacity 
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#0A0A0F" />
              ) : (
                <ThemedText variant="smallMedium" color="#0A0A0F">
                  {isLogin ? '登录' : '注册'}
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <ThemedText variant="caption" color={theme.textMuted}>
              {isLogin ? '还没有账号？' : '已有账号？'}
            </ThemedText>
            <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); }}>
              <ThemedText variant="captionMedium" color="#00F0FF">
                {isLogin ? '立即注册' : '去登录'}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
