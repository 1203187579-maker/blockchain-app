import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeRouter } from '@/hooks/useSafeRouter';

/**
 * 兼容搜狗浏览器的按钮组件
 */
function WebButton({ 
  title, 
  onPress, 
  style, 
  textStyle, 
  disabled 
}: { 
  title: string; 
  onPress: () => void; 
  style?: any; 
  textStyle?: any;
  disabled?: boolean;
}) {
  const handlePress = () => {
    if (!disabled && onPress) {
      onPress();
    }
  };

  return (
    <View 
      style={[styles.buttonBase, disabled && styles.buttonDisabled, style]}
      // @ts-ignore - Web only
      onClick={handlePress}
      // @ts-ignore - Web only
      onTouchEnd={(e: any) => {
        e && e.preventDefault && e.preventDefault();
        handlePress();
      }}
    >
      <Text style={[styles.buttonTextBase, textStyle]}>{title}</Text>
    </View>
  );
}

export default function LoginScreen() {
  const router = useSafeRouter();
  const [walletAddress, setWalletAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!walletAddress.trim()) {
      Alert.alert('提示', '请输入钱包地址');
      return;
    }
    if (!password.trim()) {
      Alert.alert('提示', '请输入密码');
      return;
    }

    setLoading(true);
    try {
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;
      
      /**
       * 服务端文件：server/src/routes/auth.ts
       * 接口：POST /api/v1/auth/login
       * Body 参数：walletAddress: string, password: string
       */
      const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: walletAddress.trim(), password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await AsyncStorage.setItem('walletAddress', walletAddress.trim());
        await AsyncStorage.setItem('authToken', data.data?.token || 'mock-token');
        router.replace('/');
      } else {
        Alert.alert('登录失败', data.error || '请检查钱包地址和密码');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('错误', '网络连接失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWallet = () => {
    router.push('/register');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.content}>
        <Text style={styles.logo}>🪙</Text>
        <Text style={styles.title}>DeFi Wallet</Text>
        <Text style={styles.subtitle}>安全可靠的区块链资产管理平台</Text>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>钱包地址</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入钱包地址"
              placeholderTextColor="#6B7280"
              value={walletAddress}
              onChangeText={setWalletAddress}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>密码</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入密码"
              placeholderTextColor="#6B7280"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <WebButton
            title={loading ? '登录中...' : '登录'}
            onPress={handleLogin}
            disabled={loading}
            style={styles.loginButton}
            textStyle={styles.loginButtonText}
          />

          <WebButton
            title="创建新钱包"
            onPress={handleCreateWallet}
            style={styles.registerButton}
            textStyle={styles.registerButtonText}
          />
        </View>

        <Text style={styles.hint}>
          首次使用？点击"创建新钱包"开始
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 48,
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  buttonBase: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonTextBase: {
    fontSize: 16,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#F59E0B',
    marginTop: 8,
  },
  loginButtonText: {
    color: '#000000',
  },
  registerButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  registerButtonText: {
    color: '#F59E0B',
  },
  hint: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 32,
  },
});
